const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

async function startPlugin(ids, selectedId) {
  const commands = new Map();
  const opened = [];
  let start;
  let menu;
  let updates = 0;
  const moves = [];
  class NoteTabs {
    get length() { return ids.length; }
    indexOf(id) { return ids.indexOf(id); }
    async moveWithIndex(source, target) {
      moves.push([source, target]);
      const [id] = ids.splice(source, 1);
      ids.splice(target, 0, id);
    }
    get(index) { return { id: ids[index] }; }
  }
  class Settings { async register() {} }
  class Panel {
    async register() {}
    async updateWebview() { updates++; }
  }
  const joplin = {
    plugins: { register: (plugin) => { start = plugin.onStart; } },
    commands: {
      register: async (command) => commands.set(command.name, command),
      execute: async (name, id) => { opened.push([name, id]); },
    },
    data: {},
    settings: { onChange() {} },
    workspace: {
      selectedNote: async () => selectedId ? { id: selectedId } : null,
      onNoteSelectionChange() {},
      onNoteChange() {},
      onSyncComplete() {},
    },
    views: {
      dialogs: {},
      menus: { create: async (_id, _label, items) => { menu = items; } },
      menuItems: { create: async () => {} },
    },
  };
  const modules = {
    api: { default: joplin },
    'api/types': { MenuItemLocation: {} },
    './noteTabs': { NoteTabs },
    './lastActiveNote': { LastActiveNote: class {} },
    './settings': { Settings },
    './panel': { Panel },
  };
  const source = fs.readFileSync(path.join(__dirname, '../src/index.ts'), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(compiled, {
    exports: {},
    require: (name) => {
      assert.ok(name in modules, `Unexpected import: ${name}`);
      return modules[name];
    },
  });
  await start();
  updates = 0;
  return { commands, opened, menu, ids, moves, updates: () => updates };
}

for (const [endpoint, target] of [['First', 'a'], ['Last', 'd']]) {
  test(`${endpoint}: opens only the endpoint, skipping intermediate notes`, async () => {
    const plugin = await startPlugin(['a', 'b', 'c', 'd'], 'c');
    await plugin.commands.get(`tabsSwitch${endpoint}`).execute();
    assert.deepEqual(plugin.opened, [['openNote', target]]);
    assert.ok(plugin.menu.some(item => item.commandName === `tabsSwitch${endpoint}`));
  });

  test(`${endpoint}: does not reopen the active endpoint`, async () => {
    const plugin = await startPlugin(['a', 'b', 'c', 'd'], target);
    await plugin.commands.get(`tabsSwitch${endpoint}`).execute();
    assert.deepEqual(plugin.opened, []);
  });

  for (const [label, ids, selected] of [
    ['empty tabs', [], 'a'],
    ['one active tab', ['a'], 'a'],
    ['no selected note', ['a', 'b'], null],
  ]) {
    test(`${endpoint}: safely handles ${label}`, async () => {
      const plugin = await startPlugin(ids, selected);
      await plugin.commands.get(`tabsSwitch${endpoint}`).execute();
      assert.deepEqual(plugin.opened, []);
    });
  }
}

test('endpoints follow the current tab order', async () => {
  const plugin = await startPlugin(['d', 'b', 'a'], 'b');
  await plugin.commands.get('tabsSwitchFirst').execute();
  await plugin.commands.get('tabsSwitchLast').execute();
  assert.deepEqual(plugin.opened, [['openNote', 'd'], ['openNote', 'a']]);
});

for (const [endpoint, expected, target] of [
  ['First', ['c', 'a', 'b', 'd'], 0],
  ['Last', ['a', 'b', 'd', 'c'], 3],
]) {
  test(`move ${endpoint}: reorders once without opening any note`, async () => {
    const plugin = await startPlugin(['a', 'b', 'c', 'd'], 'c');
    await plugin.commands.get(`tabsMove${endpoint}`).execute();
    assert.deepEqual(plugin.ids, expected);
    assert.deepEqual(plugin.moves, [[2, target]]);
    assert.deepEqual(plugin.opened, []);
    assert.equal(plugin.updates(), 1);
    assert.ok(plugin.menu.some(item => item.commandName === `tabsMove${endpoint}`));
    assert.equal(plugin.commands.get(`tabsMove${endpoint}`).enabledCondition, 'oneNoteSelected');
  });

  for (const [label, ids, selected] of [
    ['empty tabs', [], 'a'],
    ['one active tab', ['a'], 'a'],
    ['no selection', ['a', 'b'], null],
    ['selected note absent from tabs', ['a', 'b'], 'x'],
    ['already at endpoint', ['a', 'b'], endpoint === 'First' ? 'a' : 'b'],
  ]) {
    test(`move ${endpoint}: no-op for ${label}`, async () => {
      const before = [...ids];
      const plugin = await startPlugin(ids, selected);
      await plugin.commands.get(`tabsMove${endpoint}`).execute();
      assert.deepEqual(plugin.ids, before);
      assert.deepEqual(plugin.moves, []);
      assert.deepEqual(plugin.opened, []);
      assert.equal(plugin.updates(), 0);
    });
  }
}

test('moving to endpoints uses the current order and repeated requests are no-ops', async () => {
  const plugin = await startPlugin(['d', 'c', 'a', 'b'], 'c');
  await plugin.commands.get('tabsMoveFirst').execute();
  await plugin.commands.get('tabsMoveFirst').execute();
  await plugin.commands.get('tabsMoveLast').execute();
  await plugin.commands.get('tabsMoveLast').execute();
  assert.deepEqual(plugin.ids, ['d', 'a', 'b', 'c']);
  assert.deepEqual(plugin.moves, [[1, 0], [0, 3]]);
  assert.equal(plugin.updates(), 2);
  assert.deepEqual(plugin.opened, []);
});
