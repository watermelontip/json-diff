import { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { diffJson, formatValue } from './lib/differ';

const sample1 = `{
  "name": "张三",
  "age": 25,
  "email": "zhangsan@example.com",
  "address": {
    "city": "北京",
    "street": "人民路123号"
  },
  "skills": ["JavaScript", "React"]
}`;

const sample2 = `{
  "name": "张三",
  "age": 26,
  "email": "zhangsan@example.com",
  "address": {
    "city": "上海",
    "street": "人民路123号",
    "zipCode": "200000"
  },
  "skills": ["JavaScript", "React", "TypeScript"],
  "isActive": true
}`;

function App() {
  const [json1, setJson1] = useState(sample1);
  const [json2, setJson2] = useState(sample2);
  const [error1, setError1] = useState<string | null>(null);
  const [error2, setError2] = useState<string | null>(null);

  const diffs = useMemo(() => {
    try {
      const obj1 = JSON.parse(json1);
      setError1(null);
      try {
        const obj2 = JSON.parse(json2);
        setError2(null);
        return diffJson(obj1, obj2);
      } catch (e) {
        setError2(e instanceof Error ? e.message : '无效的 JSON');
        return [];
      }
    } catch (e) {
      setError1(e instanceof Error ? e.message : '无效的 JSON');
      return [];
    }
  }, [json1, json2]);

  const stats = useMemo(() => {
    const added = diffs.filter(d => d.type === 'added').length;
    const removed = diffs.filter(d => d.type === 'removed').length;
    const changed = diffs.filter(d => d.type === 'changed').length;
    return { added, removed, changed, total: diffs.length };
  }, [diffs]);

  const handleSwap = useCallback(() => {
    setJson1(json2);
    setJson2(json1);
  }, [json1, json2]);

  const handleFormat = useCallback((which: 1 | 2) => {
    try {
      const setter = which === 1 ? setJson1 : setJson2;
      const json = which === 1 ? json1 : json2;
      setter(JSON.stringify(JSON.parse(json), null, 2));
    } catch {}
  }, [json1, json2]);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">JSON 差异比较</h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">比较两个 JSON 对象，可视化显示差异</p>
        </div>

        {/* Stats */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-xs text-dark-600 dark:text-dark-300">新增: {stats.added}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-xs text-dark-600 dark:text-dark-300">删除: {stats.removed}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="text-xs text-dark-600 dark:text-dark-300">修改: {stats.changed}</span>
            </div>
            <div className="flex-1" />
            <button onClick={handleSwap} className="px-3 py-2 text-xs rounded-lg bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">交换</button>
            <button onClick={() => handleFormat(1)} className="px-3 py-2 text-xs rounded-lg bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">格式化左</button>
            <button onClick={() => handleFormat(2)} className="px-3 py-2 text-xs rounded-lg bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">格式化右</button>
          </div>
        </div>

        {/* Input */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300">JSON 1 (原始)</h3>
              {error1 && <span className="text-xs text-red-500">{error1}</span>}
            </div>
            <textarea value={json1} onChange={(e) => setJson1(e.target.value)}
              className={`w-full min-h-[250px] p-4 rounded-lg bg-dark-50 dark:bg-dark-900 border ${error1 ? 'border-red-300 dark:border-red-700' : 'border-dark-200 dark:border-dark-700 focus:border-primary-500'} focus:ring-2 focus:ring-primary-500/20 outline-none resize-y font-mono text-sm leading-relaxed text-dark-800 dark:text-dark-200 transition-all`}
              spellCheck={false} />
          </div>
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300">JSON 2 (比较)</h3>
              {error2 && <span className="text-xs text-red-500">{error2}</span>}
            </div>
            <textarea value={json2} onChange={(e) => setJson2(e.target.value)}
              className={`w-full min-h-[250px] p-4 rounded-lg bg-dark-50 dark:bg-dark-900 border ${error2 ? 'border-red-300 dark:border-red-700' : 'border-dark-200 dark:border-dark-700 focus:border-primary-500'} focus:ring-2 focus:ring-primary-500/20 outline-none resize-y font-mono text-sm leading-relaxed text-dark-800 dark:text-dark-200 transition-all`}
              spellCheck={false} />
          </div>
        </div>

        {/* Diff results */}
        <div className="glass-card p-4 sm:p-6 mb-8 animate-fade-in">
          <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">差异结果</h3>
          {diffs.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-dark-400 dark:text-dark-600">
              <p className="text-sm">两个 JSON 完全相同</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {diffs.map((diff, i) => (
                <div key={i} className={`p-3 rounded-lg border ${
                  diff.type === 'added' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700' :
                  diff.type === 'removed' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700' :
                  'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700'
                }`}>
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
                      diff.type === 'added' ? 'bg-green-500 text-white' :
                      diff.type === 'removed' ? 'bg-red-500 text-white' :
                      'bg-yellow-500 text-white'
                    }`}>
                      {diff.type === 'added' ? '新增' : diff.type === 'removed' ? '删除' : '修改'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-xs text-dark-700 dark:text-dark-300 mb-1">{diff.path}</p>
                      {diff.type === 'removed' && (
                        <pre className="text-xs text-red-600 dark:text-red-400 whitespace-pre-wrap">{formatValue(diff.oldValue)}</pre>
                      )}
                      {diff.type === 'added' && (
                        <pre className="text-xs text-green-600 dark:text-green-400 whitespace-pre-wrap">{formatValue(diff.newValue)}</pre>
                      )}
                      {diff.type === 'changed' && (
                        <div className="flex gap-4">
                          <div className="flex-1">
                            <p className="text-[10px] text-dark-400 mb-1">旧值:</p>
                            <pre className="text-xs text-red-600 dark:text-red-400 whitespace-pre-wrap">{formatValue(diff.oldValue)}</pre>
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] text-dark-400 mb-1">新值:</p>
                            <pre className="text-xs text-green-600 dark:text-green-400 whitespace-pre-wrap">{formatValue(diff.newValue)}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            JsonDiff — JSON 差异比较工具 · 数据在浏览器本地处理 ·{' '}
            <a href="https://github.com/watermelontip/json-diff" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;