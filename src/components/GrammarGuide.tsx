import { useState } from 'react';
import { AlertTriangle, BookOpen, Search } from 'lucide-react';

const IRREGULAR_VERBS_REFERENCE = [
  { v1: 'begin', v2: 'began', v3: 'begun' },
  { v1: 'break', v2: 'broke', v3: 'broken' },
  { v1: 'bring', v2: 'brought', v3: 'brought' },
  { v1: 'build', v2: 'built', v3: 'built' },
  { v1: 'buy', v2: 'bought', v3: 'bought' },
  { v1: 'catch', v2: 'caught', v3: 'caught' },
  { v1: 'choose', v2: 'chose', v3: 'chosen' },
  { v1: 'draw', v2: 'drew', v3: 'drawn' },
  { v1: 'feel', v2: 'felt', v3: 'felt' },
  { v1: 'fly', v2: 'flew', v3: 'flown' },
  { v1: 'forget', v2: 'forgot', v3: 'forgotten' },
  { v1: 'forgive', v2: 'forgave', v3: 'forgiven' },
  { v1: 'keep', v2: 'kept', v3: 'kept' },
  { v1: 'leave', v2: 'left', v3: 'left' },
  { v1: 'lose', v2: 'lost', v3: 'lost' },
  { v1: 'ride', v2: 'rode', v3: 'ridden' },
  { v1: 'shine', v2: 'shone', v3: 'shone' },
  { v1: 'speak', v2: 'spoke', v3: 'spoken' },
  { v1: 'steal', v2: 'stole', v3: 'stolen' },
  { v1: 'swim', v2: 'swam', v3: 'swum' },
  { v1: 'teach', v2: 'taught', v3: 'taught' },
  { v1: 'think', v2: 'thought', v3: 'thought' },
  { v1: 'throw', v2: 'threw', v3: 'thrown' },
  { v1: 'wear', v2: 'wore', v3: 'worn' },
  { v1: 'win', v2: 'won', v3: 'won' },
  { v1: 'write', v2: 'wrote', v3: 'written' },
];

export function GrammarGuide() {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = IRREGULAR_VERBS_REFERENCE.filter(
    (item) =>
      item.v1.includes(searchTerm.toLowerCase().trim()) ||
      item.v2.includes(searchTerm.toLowerCase().trim()) ||
      item.v3.includes(searchTerm.toLowerCase().trim())
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-sky-700 text-sm font-semibold mb-2">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Time Traveler’s Field Manual</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Simple Past Tense Grammar Rules
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
          Review these patterns whenever you get stuck on a tricky mission. Pay special attention to
          when to use <span className="font-semibold text-slate-900">V2</span> versus{' '}
          <span className="font-semibold text-slate-900">did / didn’t + V1</span>, and when to use{' '}
          <span className="font-semibold text-slate-900">was / were</span>.
        </p>

        {/* Core Rules Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">1. Simple Past Positive</h2>
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-sky-700">
              Subject + V2 + Object
            </p>
            <p className="mt-2 text-sm text-slate-700">
              Example: <span className="italic">She wrote a letter yesterday.</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">2. Simple Past Negative</h2>
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-sky-700">
              Subject + did not + V1 + Object
            </p>
            <p className="mt-2 text-sm text-slate-700">
              Example: <span className="italic">She did not write a letter yesterday.</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">3. Simple Past Interrogative</h2>
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-sky-700">
              Did + Subject + V1 + Object?
            </p>
            <p className="mt-2 text-sm text-slate-700">
              Example: <span className="italic">Did she write a letter yesterday?</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">4. WH-Questions</h2>
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-sky-700">
              WH-word + did + Subject + V1?
            </p>
            <p className="mt-2 text-sm text-slate-700">
              Example: <span className="italic">Where did you go yesterday?</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">5. Past Form of Be</h2>
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold text-sky-700">
              I / He / She / It = was · You / We / They = were
            </p>
            <p className="mt-2 text-sm text-slate-700">
              Negative: <span className="italic">They were not at school yesterday.</span>
            </p>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
            <h2 className="text-base font-bold text-amber-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>6. The Golden Rule</span>
            </h2>
            <p className="mt-2 text-sm font-semibold text-amber-950">
              Never use V2 after <span className="font-mono">did</span> or{' '}
              <span className="font-mono">didn’t</span>!
            </p>
            <p className="mt-2 text-xs text-amber-900">
              Wrong: She didn’t went. → Right: She didn’t go.
            </p>
          </div>
        </div>
      </section>

      {/* Searchable Irregular Verb Reference Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Essential Irregular Verbs (V1 · V2 · V3)</h2>
            <p className="text-sm text-slate-600">
              Study these 26 irregular verbs frequently tested across all 7 eras.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search verb (e.g. catch)..."
              aria-label="Search irregular verbs"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-3 px-4">Base Form (V1)</th>
                <th className="py-3 px-4">Simple Past (V2)</th>
                <th className="py-3 px-4">Past Participle (V3)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-6 px-4 text-center text-slate-500">
                    No matching verb found. Try another word!
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.v1} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{row.v1}</td>
                    <td className="py-2.5 px-4 font-mono font-semibold text-sky-700">{row.v2}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-700">{row.v3}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
