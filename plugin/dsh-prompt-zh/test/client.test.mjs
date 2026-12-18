import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CLIENT_JS_PATH = join(__dirname, "..", "client.js");
const CLIENT_SRC = readFileSync(CLIENT_JS_PATH, "utf8");

function createMockReact() {
  let stateValues = [];
  let stateIdx = 0;
  let refs = [];
  let refIdx = 0;
  let cleanups = [];

  const React = {
    createElement(type, props, ...children) {
      const flat = [];
      for (const c of children) {
        if (Array.isArray(c)) flat.push(...c);
        else if (c !== null && c !== undefined && c !== false) flat.push(c);
      }
      return { type, props: props || {}, children: flat };
    },
    useSyncExternalStore(_subscribe, getSnapshot) {
      return getSnapshot();
    },
    useState(initial) {
      const i = stateIdx++;
      if (!(i in stateValues)) {
        stateValues[i] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        stateValues[i] = typeof next === "function" ? next(stateValues[i]) : next;
      };
      return [stateValues[i], setState];
    },
    useRef(initial) {
      const i = refIdx++;
      if (!(i in refs)) refs[i] = { current: initial };
      return refs[i];
    },
    useEffect(fn) {
      const cleanup = fn();
      if (typeof cleanup === "function") cleanups.push(cleanup);
    },
  };

  function render(Component, props) {
    stateIdx = 0;
    refIdx = 0;
    return Component(props);
  }

  function unmount() {
    for (const fn of cleanups.splice(0)) fn();
    stateValues = [];
    refs = [];
  }

  return { React, render, unmount };
}

function findNodes(node, pred, out = []) {
  if (!node || typeof node !== "object") return out;
  if (pred(node)) out.push(node);
  if (Array.isArray(node.children)) {
    for (const c of node.children) findNodes(c, pred, out);
  }
  return out;
}

function textOf(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (!node || typeof node !== "object") return "";
  return (node.children || []).map(textOf).join("");
}

function loadClientModule(src = CLIENT_SRC) {
  let registered = null;
  const mockReact = createMockReact();
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(def) {
          registered = def;
        },
      },
    },
    Object,
    Boolean,
    String,
    Array,
    console,
  };
  vm.runInNewContext(src, sandbox, { filename: CLIENT_JS_PATH });
  assert.ok(registered, "client.js must call window.__ModuleLoader__.load");
  const mod = registered.factory((dep) => {
    if (dep === "react") return mockReact.React;
    throw new Error(`Unexpected require: ${dep}`);
  });
  return { id: registered.id, mod, mockReact };
}

function createMockForm(initialSnap) {
  let snap = structuredClone(initialSnap);
  const calls = [];
  const listeners = new Set();
  return {
    calls,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getSnapshot() {
      return snap;
    },
    setSnapshot(next) {
      snap = structuredClone(next);
      for (const fn of listeners) fn();
    },
    async set(key, value) {
      calls.push({ key, value });
      if (snap.status !== "ready" || snap.writable !== true) return false;
      snap = { ...snap, value: { ...(snap.value || {}), [key]: value } };
      for (const fn of listeners) fn();
      return true;
    },
  };
}

test("client.js registers module, locale, and plugins.bundle.config slot while prompt-zh-v5 is served", () => {
  const { id, mod } = loadClientModule();
  assert.equal(id, "dsh-prompt-zh");
  assert.deepEqual([...mod.inject], ["slots", "locale", "configForms"]);
  assert.equal(mod.__test.FORM_ID, "prompt-zh-v5");
  assert.equal(mod.__test.MODULE_ID, "dsh-prompt-zh");

  // Public release neutral default guard
  assert.equal(
    mod.__test.DEFAULTS.customPrompt,
    "请使用自然、清晰的中文回复。代码、命令、标识符及报错原文可保持原样。"
  );

  const registeredLocales = [];
  const registeredSlots = [];
  let whileServedIds = null;

  const form = createMockForm({
    status: "ready",
    writable: true,
    value: { translateSystemPrompt: true, enableCustomPrompt: true, customPrompt: "abc" },
  });

  const ctx = {
    effect(fn) {
      return fn();
    },
    locale: {
      register(ns, dicts) {
        registeredLocales.push({ ns, dicts });
        return () => {};
      },
      bind(ns) {
        const zh = mod.__test.DICTIONARIES.zh;
        return (k) => zh[k] ?? `${ns}.${k}`;
      },
    },
    configForms: {
      get(formId) {
        assert.equal(formId, "prompt-zh-v5");
        return form;
      },
      whileServed(ids, cb) {
        whileServedIds = ids;
        return cb();
      },
    },
    slots: {
      inject(name, cb) {
        assert.equal(name, "plugins.bundle.config");
        return cb();
      },
      register(meta, component) {
        registeredSlots.push({ meta, component });
        return () => {};
      },
    },
  };

  mod.apply(ctx);
  assert.equal(registeredLocales.length, 1);
  assert.equal(registeredLocales[0].ns, "settings.promptZhV5");
  assert.deepEqual([...whileServedIds], ["prompt-zh-v5"]);
  assert.equal(registeredSlots.length, 1);
  assert.equal(registeredSlots[0].meta.name, "plugins.bundle.config");
  assert.equal(registeredSlots[0].meta.key, "dsh-prompt-zh");
});

test("PromptZhSettings toggles both switches, edits/saves customPrompt, clears to empty, and resets default", async () => {
  const { mod, mockReact } = loadClientModule();
  const { PromptZhSettings, DEFAULTS, DICTIONARIES } = mod.__test;
  const t = (k) => DICTIONARIES.zh[k] ?? k;

  const form = createMockForm({
    status: "ready",
    writable: true,
    value: {
      translateSystemPrompt: true,
      enableCustomPrompt: true,
      customPrompt: DEFAULTS.customPrompt,
    },
  });

  let tree = mockReact.render(PromptZhSettings, { form, t });
  const transBtn = findNodes(tree, (n) => n.props?.["data-field"] === "translateSystemPrompt")[0];
  const customBtn = findNodes(tree, (n) => n.props?.["data-field"] === "enableCustomPrompt")[0];
  const saveBtn = findNodes(tree, (n) => n.props?.["data-action"] === "save-prompt")[0];
  assert.equal(transBtn.props["aria-checked"], true);
  assert.equal(customBtn.props["aria-checked"], true);
  assert.equal(saveBtn.props.disabled, true);

  await transBtn.props.onClick();
  assert.deepEqual(form.calls.at(-1), { key: "translateSystemPrompt", value: false });

  tree = mockReact.render(PromptZhSettings, { form, t });
  const customBtn2 = findNodes(tree, (n) => n.props?.["data-field"] === "enableCustomPrompt")[0];
  await customBtn2.props.onClick();
  assert.deepEqual(form.calls.at(-1), { key: "enableCustomPrompt", value: false });

  tree = mockReact.render(PromptZhSettings, { form, t });
  const ta = findNodes(tree, (n) => n.props?.["data-field"] === "customPrompt")[0];
  ta.props.onChange({ target: { value: "Custom prompt text" } });

  tree = mockReact.render(PromptZhSettings, { form, t });
  const saveBtn2 = findNodes(tree, (n) => n.props?.["data-action"] === "save-prompt")[0];
  assert.equal(saveBtn2.props.disabled, false);
  await saveBtn2.props.onClick();
  assert.deepEqual(form.calls.at(-1), { key: "customPrompt", value: "Custom prompt text" });

  tree = mockReact.render(PromptZhSettings, { form, t });
  const clearBtn = findNodes(tree, (n) => n.props?.["data-action"] === "clear-prompt")[0];
  await clearBtn.props.onClick();
  assert.deepEqual(form.calls.at(-1), { key: "customPrompt", value: "" });

  tree = mockReact.render(PromptZhSettings, { form, t });
  const resetBtn = findNodes(tree, (n) => n.props?.["data-action"] === "reset-default")[0];
  await resetBtn.props.onClick();
  assert.deepEqual(form.calls.at(-1), { key: "customPrompt", value: DEFAULTS.customPrompt });

  mockReact.unmount();
});

test("PromptZhSettings respects readonly and loading states without mutating form", async () => {
  const { mod, mockReact } = loadClientModule();
  const { PromptZhSettings, DICTIONARIES } = mod.__test;
  const t = (k) => DICTIONARIES.zh[k] ?? k;

  const roForm = createMockForm({
    status: "ready",
    writable: false,
    value: { translateSystemPrompt: true, enableCustomPrompt: true, customPrompt: "hello" },
  });
  let tree = mockReact.render(PromptZhSettings, { form: roForm, t });
  const transBtn = findNodes(tree, (n) => n.props?.["data-field"] === "translateSystemPrompt")[0];
  assert.equal(transBtn.props.disabled, true);
  assert.ok(textOf(tree).includes(DICTIONARIES.zh.readonlyBanner));
  await transBtn.props.onClick();
  assert.equal(roForm.calls.length, 0);

  roForm.setSnapshot({ status: "loading", writable: false });
  tree = mockReact.render(PromptZhSettings, { form: roForm, t });
  assert.ok(textOf(tree).includes(DICTIONARIES.zh.loading));

  mockReact.unmount();
});
