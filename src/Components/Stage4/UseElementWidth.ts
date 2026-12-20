// Tracks the rendered width of an element so SVG charts can lay out in real pixels (text stays readable on phones).

import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/** Returns a template ref to attach and its current width in pixels (`fallback` until measured). */
export function useElementWidth(fallback = 600): { element: Ref<HTMLElement | null>; width: Ref<number> } {
  const element = ref<HTMLElement | null>(null);
  const width = ref(fallback);
  let observer: ResizeObserver | null = null;
  onMounted(() => {
    if (!element.value) return;
    width.value = element.value.clientWidth || fallback;
    if (typeof ResizeObserver === 'undefined') return;
    observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) width.value = entry.contentRect.width;
    });
    observer.observe(element.value);
  });
  onBeforeUnmount(() => observer?.disconnect());
  return { element, width };
}
