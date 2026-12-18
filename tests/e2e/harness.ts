import { type Component, type VNode, createApp, defineComponent, h } from 'vue';

import { UiloConfigProvider, type UiloConfigPatch } from '@uilo/kit-config';

export interface LabCase {
  id: string;
  label: string;
  run: () => string | Promise<string>;
}

export const resetRoot = (): void => {
  const root = document.documentElement;
  delete root.dataset.theme;
  delete root.dataset.themePreference;
  delete root.dataset.brand;
  delete root.dataset.uiloTouch;
  delete root.dataset.uiloMobile;
  root.removeAttribute('data-uilo-style');
  root.removeAttribute('style');
};

export const writeOutput = (id: string, text: string): void => {
  const element = document.getElementById(`result-${id}`);
  if (!element) throw new Error(`缺少输出节点 result-${id}`);
  element.textContent = text;
  element.dataset.state = 'ready';
};

export const mountText = (
  component: Component,
): { text: string; unmount: () => void } => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(component);
  app.mount(host);
  return {
    text: host.textContent ?? '',
    unmount: () => {
      app.unmount();
      host.remove();
    },
  };
};

export const withProviderText = (config: UiloConfigPatch, child: () => VNode): string => {
  const wrapper = defineComponent({
    setup() {
      return () => h(UiloConfigProvider, { config }, { default: child });
    },
  });
  const mounted = mountText(wrapper);
  const text = mounted.text;
  mounted.unmount();
  return text;
};

export const waitForCondition = async (
  predicate: () => boolean,
  timeoutMs = 2000,
): Promise<void> => {
  const deadline = performance.now() + timeoutMs;
  while (!predicate()) {
    if (performance.now() > deadline) throw new Error('等待条件超时');
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
};

export const appendCases = (parent: HTMLElement, cases: readonly LabCase[]): void => {
  for (const item of cases) {
    const section = document.createElement('section');
    const button = document.createElement('button');
    button.id = `run-${item.id}`;
    button.type = 'button';
    button.textContent = item.label;
    const output = document.createElement('pre');
    output.id = `result-${item.id}`;
    output.dataset.state = 'pending';
    button.addEventListener('click', () => {
      void Promise.resolve()
        .then(() => item.run())
        .then((text) => {
          writeOutput(item.id, text);
        })
        .catch((error: unknown) => {
          writeOutput(item.id, `ERROR: ${error instanceof Error ? error.message : String(error)}`);
        });
    });
    section.append(button, output);
    parent.append(section);
  }
};
