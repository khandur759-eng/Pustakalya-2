// Polyfills for modern JavaScript features required in browser and webview environments

// 1. Polyfill for Iterator object and Iterator.prototype (ES2024 Iterator Helpers Proposal)
if (typeof (globalThis as any).Iterator === 'undefined') {
  const IteratorConstructor = function Iterator() {};
  let iteratorProto: any = {};
  try {
    const arrayIteratorProto = Object.getPrototypeOf([][Symbol.iterator]());
    iteratorProto = Object.getPrototypeOf(arrayIteratorProto) || {};
  } catch {
    iteratorProto = {};
  }
  IteratorConstructor.prototype = iteratorProto;
  (globalThis as any).Iterator = IteratorConstructor;
}

if (typeof (globalThis as any).Iterator?.prototype?.join !== 'function') {
  try {
    (globalThis as any).Iterator.prototype.join = function (separator?: string) {
      const sep = separator !== undefined ? String(separator) : ',';
      let result = '';
      let first = true;
      for (const item of this as any) {
        if (!first) result += sep;
        result += item;
        first = false;
      }
      return result;
    };
  } catch (e) {
    console.warn('Iterator.prototype.join polyfill warning', e);
  }
}

// 2. Polyfill for Promise.withResolvers (ES2024)
if (typeof (Promise as any).withResolvers !== 'function') {
  (Promise as any).withResolvers = function <T>() {
    let resolve!: (value: T | PromiseLike<T>) => void;
    let reject!: (reason?: any) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

// 3. Polyfill for Object.groupBy (ES2024)
if (typeof (Object as any).groupBy !== 'function') {
  (Object as any).groupBy = function <T, K extends PropertyKey>(
    items: Iterable<T>,
    callback: (item: T, index: number) => K
  ): Partial<Record<K, T[]>> {
    const result = Object.create(null) as Record<K, T[]>;
    let i = 0;
    for (const item of items) {
      const key = callback(item, i++);
      if (!result[key]) {
        result[key] = [];
      }
      result[key].push(item);
    }
    return result;
  };
}

export {};
