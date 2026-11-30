import { useState } from 'react';
import Papa from 'papaparse';
import { BarChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BENFORD = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];

export default function App() {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [cols, setCols] = useState<string[]>([]);
  const [col, setCol] = useState('');

  const parseCsv = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, meta }) => {
        setRows(data);
        setCols(meta.fields ?? []);
        setCol('');
      },
    });
  };

  const counts = Array(9).fill(0);
  let total = 0;

  for (const row of rows) {
    const digit = String(row[col] ?? '').match(/[1-9]/)?.[0];
    if (digit) {
      counts[Number(digit) - 1]++;
      total++;
    }
  }

  const chartData = BENFORD.map((benford, i) => ({
    digit: String(i + 1),
    data: total ? Number(((counts[i] / total) * 100).toFixed(1)) : 0,
    benford,
  }));

  return (
    <div style={{ maxWidth: 760, margin: '2rem auto', padding: '0 1rem', fontFamily: 'sans-serif' }}>
      <h1>Benfordův zákon</h1>

      <input
        type="file"
        accept=".csv"
        onChange={(e) => e.target.files?.[0] && parseCsv(e.target.files[0])}
      />

      {cols.length > 0 && (
        <div style={{ margin: '16px 0' }}>
          <select value={col} onChange={(e) => setCol(e.target.value)}>
            <option value="">-- vyber sloupec --</option>
            {cols.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ marginLeft: 12 }}>Čísel: {total}</span>
        </div>
      )}

      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <XAxis dataKey="digit" />
            <YAxis unit="%" />
            <Tooltip />
            <Legend />
            <Bar dataKey="data" name="Data (%)" fill="#3b82f6" />
            <Line dataKey="benford" name="Benford (%)" stroke="#ef4444" strokeWidth={2} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}