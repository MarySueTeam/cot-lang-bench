/* Classic-script browser bundle for DeepSeek Harness Web UI inline bundle config. */
(function () {
  'use strict';

  const MODULE_ID = "dsh-prompt-zh";
  const FORM_ID = 'prompt-zh-v5';
  const LOCALE_NS = 'settings.promptZhV5';
  const DEFAULT_CUSTOM_PROMPT = "请使用自然、清晰的中文回复。代码、命令、标识符及报错原文可保持原样。";

  const DEFAULTS = Object.freeze({
    personaPrompt: '',
    rulesPrompt: DEFAULT_CUSTOM_PROMPT,
    translateSystemPrompt: true,
    enableCustomPrompt: true,
    customPrompt: DEFAULT_CUSTOM_PROMPT,
  });

  const DICTIONARIES = {
    zh: {
      title: '系统提示词汉化与自定义提示词',
      subtitle: '两处分别保存，清空或恢复默认后也要点「保存」。下次组装提示词时生效；请新建会话查看首段。',
      loading: '正在读取配置…',
      unavailable: '此连接无法读取宿主设置。',
      readonlyBanner: '当前连接只能查看设置，不能修改。',
      saving: '保存中…',
      saved: '已保存',
      error: '保存失败，请稍后重试。',
      on: '已开启',
      off: '已关闭',
      statusTranslateOn: '系统汉化：开',
      statusTranslateOff: '系统汉化：关',
      statusCustomOn: '自定义提示词：开',
      statusCustomEmpty: '自定义提示词：开（正文为空，等同关闭）',
      statusCustomOff: '自定义提示词：关',
      charsUnit: '字',
      switchesTitle: '独立功能开关',
      translateLabel: '系统自带提示词翻译',
      translateHint: '仅将 DSH 原生英文系统提示词、规划模式、运行时上下文与技能摘要等义汉化；不附加人设或思考语言锁。',
      customToggleLabel: '启用自定义提示词',
      customToggleHint: '同时控制人设和规则。关闭不删除已保存内容，也不影响翻译。',
      personaTitle: '首段人设',
      personaHint: '放在系统提示词第一段，后面保留原有模型身份。留空并保存即可只用原身份。',
      promptTitle: '末尾规则',
      promptHint: '原样放在系统提示词末尾，例如中文思考要求和输出规范。清空不影响人设。',
      savePrompt: '保存',
      clearPrompt: '清空',
      resetDefault: '恢复默认',
      discard: '撤销修改',
      dirtyHint: '未保存，离开前请保存',
    },
    en: {
      title: 'System Prompt Translation & Custom Prompt',
      subtitle: 'Save each field separately, including after clearing or restoring defaults. Changes apply on the next assembly. Start a new session to see the new opening.',
      loading: 'Loading settings…',
      unavailable: 'Host settings are unavailable on this connection.',
      readonlyBanner: 'This connection is read-only.',
      saving: 'Saving…',
      saved: 'Saved',
      error: 'Failed to save changes.',
      on: 'On',
      off: 'Off',
      statusTranslateOn: 'Built-in Translation: On',
      statusTranslateOff: 'Built-in Translation: Off',
      statusCustomOn: 'Custom Prompt: On',
      statusCustomEmpty: 'Custom Prompt: On (empty, inactive)',
      statusCustomOff: 'Custom Prompt: Off',
      charsUnit: 'chars',
      switchesTitle: 'Independent Toggles',
      translateLabel: 'Translate Built-in System Prompts',
      translateHint: 'Translates built-in DSH prompts, plan mode, runtime context, and skill summaries into Chinese without adding persona or CoT locks.',
      customToggleLabel: 'Enable Custom Prompt',
      customToggleHint: 'Controls both fields. Turning it off keeps your text and does not affect translation.',
      personaTitle: 'Opening persona',
      personaHint: 'Appears before the original model identity in the first section. Save a blank value to keep only the original identity.',
      promptTitle: 'Closing rules',
      promptHint: 'Appears verbatim at the end of the system prompt. Clearing these rules does not affect the persona.',
      savePrompt: 'Save',
      clearPrompt: 'Clear',
      resetDefault: 'Restore default',
      discard: 'Discard edits',
      dirtyHint: 'Unsaved changes. Save before leaving.',
    },
  };

  const STYLE =
    '.dsh-prompt-zh-settings{max-width:100%;padding:4px 0 0;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.55}' +
    '.dsh-prompt-zh-settings .summary-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-radius:10px;background:var(--dsw-alias-bg-layer-2);font-size:12.5px;margin:8px 0 12px}' +
    '.dsh-prompt-zh-settings .badge{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);font-weight:600}' +
    '.dsh-prompt-zh-settings .badge.ok{border-color:var(--dsw-alias-brand-primary)}' +
    '.dsh-prompt-zh-settings .card{padding:12px 0;border-top:1px solid var(--dsw-alias-border-l1);margin-top:10px}' +
    '.dsh-prompt-zh-settings .card[data-card=switches]{border-top:0;margin-top:0;padding-top:4px}' +
    '.dsh-prompt-zh-settings h3{font-size:14px;margin:0 0 8px;font-weight:600}' +
    '.dsh-prompt-zh-settings p{margin:0 0 8px}' +
    '.dsh-prompt-zh-settings .muted{color:var(--dsw-alias-label-secondary);font-size:12.5px}' +
    '.dsh-prompt-zh-settings .toggle-row{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:8px 0}' +
    '.dsh-prompt-zh-settings .toggle-meta{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}' +
    '.dsh-prompt-zh-settings .toggle-meta strong{font-size:13.5px}' +
    '.dsh-prompt-zh-settings textarea{display:block;width:100%;box-sizing:border-box;min-height:180px;resize:vertical;font-family:ui-monospace,Consolas,monospace;font-size:13px;line-height:1.5;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}' +
    '.dsh-prompt-zh-settings textarea[data-field=personaPrompt]{min-height:86px}' +
    '.dsh-prompt-zh-settings textarea:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}' +
    '.dsh-prompt-zh-settings .actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:10px}' +
    '.dsh-prompt-zh-settings .btn-group{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.dsh-prompt-zh-settings button{font:inherit;font-size:13px;flex:none;padding:5px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer;transition:background .15s,border-color .15s}' +
    '.dsh-prompt-zh-settings button:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}' +
    '.dsh-prompt-zh-settings button[aria-checked="true"],.dsh-prompt-zh-settings button.primary{border-color:var(--dsw-alias-brand-primary);font-weight:600;background:var(--dsw-alias-bg-layer-2)}' +
    '.dsh-prompt-zh-settings button:disabled{opacity:.5;cursor:default}' +
    '.dsh-prompt-zh-settings .status{min-height:18px;font-size:12.5px;color:var(--dsw-alias-label-secondary)}' +
    '.dsh-prompt-zh-settings .status.error{color:var(--dsw-alias-state-error-primary)}';

  function formWritable(form) {
    const snap = form && typeof form.getSnapshot === 'function' ? form.getSnapshot() : null;
    return Boolean(snap && snap.status === 'ready' && snap.writable === true);
  }

  function registerBrowserModule() {
    if (
      typeof window === 'undefined' ||
      !window.__ModuleLoader__ ||
      typeof window.__ModuleLoader__.load !== 'function'
    ) {
      return;
    }
    window.__ModuleLoader__.load({
      id: MODULE_ID,
      factory(require) {
        const React = require('react');
        const h = React.createElement;

        function PromptZhSettings({ form, t }) {
          const state = React.useSyncExternalStore(
            (listener) => form.subscribe(listener),
            () => form.getSnapshot(),
            () => form.getSnapshot(),
          );
          const [pending, setPending] = React.useState(null);
          const [notices, setNotices] = React.useState({});
          const setNotice = (key, kind) => setNotices(prev => ({ ...prev, [key]: kind }));
          const [drafts, setDrafts] = React.useState({});
          const alive = React.useRef(true);

          React.useEffect(() => {
            alive.current = true;
            return () => {
              alive.current = false;
            };
          }, []);

          const val = (state && state.value) || {};
          const translateSystemPrompt =
            typeof val.translateSystemPrompt === 'boolean'
              ? val.translateSystemPrompt
              : DEFAULTS.translateSystemPrompt;
          const enableCustomPrompt =
            typeof val.enableCustomPrompt === 'boolean'
              ? val.enableCustomPrompt
              : DEFAULTS.enableCustomPrompt;
          const saved = {
            personaPrompt: typeof val.personaPrompt === 'string' ? val.personaPrompt : DEFAULTS.personaPrompt,
            rulesPrompt: typeof val.rulesPrompt === 'string' ? val.rulesPrompt
              : typeof val.customPrompt === 'string' ? val.customPrompt : DEFAULTS.rulesPrompt,
          };
          const isReady = Boolean(state && state.status === 'ready');
          const isReadonly = isReady && state.writable !== true;
          const disabled = pending !== null || !isReady || isReadonly;

          const updateField = async (key, nextValue, clearDraftAfter) => {
            if (!alive.current || disabled || !formWritable(form)) return;
            // Serialize form writes, but allow edits in the other draft while saving.
            setPending(key);
            if (clearDraftAfter) setNotice('switches', undefined);
            const statusKey = clearDraftAfter ? key : 'switches';
            setNotice(statusKey, 'saving');
            try {
              const ok = await form.set(key, nextValue);
              if (alive.current) {
                if (ok && clearDraftAfter) setDrafts(prev => ({ ...prev, [key]: undefined }));
                setNotice(statusKey, ok ? 'saved' : 'error');
              }
            } catch {
              if (alive.current) setNotice(statusKey, 'error');
            } finally {
              if (alive.current) setPending(null);
            }
          };

          const trimmedLen = saved.personaPrompt.trim().length + saved.rulesPrompt.trim().length;
          const customActive = enableCustomPrompt && trimmedLen > 0;
          const customBadgeText = !enableCustomPrompt
            ? t('statusCustomOff')
            : trimmedLen > 0
              ? t('statusCustomOn') + ' (' + trimmedLen + ' ' + t('charsUnit') + ')'
              : t('statusCustomEmpty');

          if (!isReady) return h('p', { role: 'status' }, t(!state || state.status === 'loading' ? 'loading' : 'unavailable'));
          const statusText = isReadonly ? t('readonlyBanner') : notices.switches ? t(notices.switches) : '';

          function editor(field, title, hint, rows) {
            const current = drafts[field] ?? saved[field];
            const dirty = current !== saved[field];
            const label = t(title);
            const error = notices[field] === 'error';
            const message = notices[field] ? t(notices[field]) : dirty ? t('dirtyHint') : '';
            const editDraft = value => {
              setDrafts(prev => ({ ...prev, [field]: value }));
              if (notices.switches === 'saved') setNotice('switches', undefined);
              setNotice(field, undefined);
            };
            const action = (id, text, value, inactive) => h('button', {
              type: 'button', disabled: disabled || inactive,
              className: id === 'save' && dirty ? 'primary' : '',
              'data-action': id + '-' + field, 'aria-label': t(text) + ' · ' + label,
              onClick: () => id === 'save' ? updateField(field, value, true) : editDraft(value),
            }, t(text));
            return h('div', { className: 'card', 'data-card': field },
              h('h3', null, label),
              h('p', { className: 'muted' }, t(hint)),
              h('textarea', {
                rows, value: current, disabled: isReadonly || pending === field, 'data-field': field, 'aria-label': label,
                onChange: (e) => editDraft(e.target.value),
              }),
              h('div', { className: 'actions' },
                h('span', { className: 'status' + (error ? ' error' : ''),
                  role: error ? 'alert' : 'status', 'aria-live': 'polite' }, message),
                h('div', { className: 'btn-group' },
                  action('save', 'savePrompt', current, !dirty),
                  dirty && action('discard', 'discard', undefined, false),
                  action('clear', 'clearPrompt', '', !current),
                  action('reset', 'resetDefault', DEFAULTS[field], current === DEFAULTS[field]),
                ),
              ),
            );
          }

          return h(
            'section',
            { className: 'dsh-prompt-zh-settings', 'aria-label': t('title') },
            h('style', null, STYLE),
            h('p', { className: 'muted' }, t('subtitle')),
            h(
              'div',
              { className: 'summary-bar', 'data-role': 'summary' },
              h(
                'span',
                { className: 'badge' + (translateSystemPrompt ? ' ok' : '') },
                t(translateSystemPrompt ? 'statusTranslateOn' : 'statusTranslateOff'),
              ),
              h(
                'span',
                { className: 'badge' + (customActive ? ' ok' : '') },
                customBadgeText,
              ),
            ),
            h(
              'div',
              { className: 'card', 'data-card': 'switches' },
              h('h3', null, t('switchesTitle')),
              h(
                'div',
                { className: 'toggle-row' },
                h(
                  'div',
                  { className: 'toggle-meta' },
                  h('strong', null, t('translateLabel')),
                  h('span', { className: 'muted' }, t('translateHint')),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'switch',
                    'aria-checked': translateSystemPrompt,
                    'aria-label': t('translateLabel'),
                    'data-field': 'translateSystemPrompt',
                    disabled,
                    onClick: () => updateField('translateSystemPrompt', !translateSystemPrompt, false),
                  },
                  t(translateSystemPrompt ? 'on' : 'off'),
                ),
              ),
              h(
                'div',
                { className: 'toggle-row' },
                h(
                  'div',
                  { className: 'toggle-meta' },
                  h('strong', null, t('customToggleLabel')),
                  h('span', { className: 'muted' }, t('customToggleHint')),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'switch',
                    'aria-checked': enableCustomPrompt,
                    'aria-label': t('customToggleLabel'),
                    'data-field': 'enableCustomPrompt',
                    disabled,
                    onClick: () => updateField('enableCustomPrompt', !enableCustomPrompt, false),
                  },
                  t(enableCustomPrompt ? 'on' : 'off'),
                ),
              ),
            ),
            statusText && h('span', { className: 'status' + (notices.switches === 'error' ? ' error' : ''),
              role: notices.switches === 'error' ? 'alert' : 'status' }, statusText),
            editor('personaPrompt', 'personaTitle', 'personaHint', 3),
            editor('rulesPrompt', 'promptTitle', 'promptHint', 10),
          );
        }

        return {
          inject: ['slots', 'locale', 'configForms'],
          __test: {
            MODULE_ID,
            FORM_ID,
            LOCALE_NS,
            DEFAULTS,
            DICTIONARIES,
            PromptZhSettings,
          },
          apply(ctx) {
            ctx.effect(() => ctx.locale.register(LOCALE_NS, DICTIONARIES), 'prompt-zh: locale');
            const form = ctx.configForms.get(FORM_ID);
            const InlineBundleConfig = (props) =>
              h(PromptZhSettings, { form, t: ctx.locale.bind(LOCALE_NS), ...(props || {}) });
            ctx.effect(
              () =>
                ctx.configForms.whileServed([FORM_ID], () =>
                  ctx.slots.inject('plugins.bundle.config', () =>
                    ctx.slots.register(
                      {
                        name: 'plugins.bundle.config',
                        key: MODULE_ID,
                        locale: LOCALE_NS,
                        inject: () => ({ form }),
                      },
                      InlineBundleConfig,
                    ),
                  ),
                ),
              'prompt-zh: inline bundle config',
            );
          },
        };
      },
    });
  }

  registerBrowserModule();
})();
