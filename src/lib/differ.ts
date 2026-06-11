export type DiffType = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffItem {
  path: string;
  type: DiffType;
  oldValue?: any;
  newValue?: any;
}

export function diffJson(obj1: any, obj2: any, path: string = ''): DiffItem[] {
  const diffs: DiffItem[] = [];

  if (obj1 === obj2) return diffs;
  if (obj1 === null || obj2 === null || typeof obj1 !== 'object' || typeof obj2 !== 'object') {
    if (obj1 !== obj2) {
      diffs.push({ path: path || '(root)', type: 'changed', oldValue: obj1, newValue: obj2 });
    }
    return diffs;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  const allKeys = new Set([...keys1, ...keys2]);

  for (const key of allKeys) {
    const currentPath = path ? `${path}.${key}` : key;
    const inObj1 = key in obj1;
    const inObj2 = key in obj2;

    if (inObj1 && !inObj2) {
      diffs.push({ path: currentPath, type: 'removed', oldValue: obj1[key] });
    } else if (!inObj1 && inObj2) {
      diffs.push({ path: currentPath, type: 'added', newValue: obj2[key] });
    } else {
      const childDiffs = diffJson(obj1[key], obj2[key], currentPath);
      diffs.push(...childDiffs);
    }
  }

  return diffs;
}

export function formatValue(value: any): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
}