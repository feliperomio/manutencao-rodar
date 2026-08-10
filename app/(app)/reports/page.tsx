import { Button } from "@/components/ui/button";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Relatórios</h1>
      <form action="/api/reports" className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 text-slate-950 md:grid-cols-5">
        <label className="text-sm font-medium text-slate-700">
          Tipo
          <select name="type" className="mt-1 h-10 rounded-md border border-slate-300 px-3 text-slate-950">
            <option value="usage">Utilização</option>
            <option value="vehicles">Veículos</option>
            <option value="drivers">Motoristas</option>
            <option value="maintenance">Manutenções</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          De
          <input name="from" type="date" className="mt-1 h-10 rounded-md border border-slate-300 px-3 text-slate-950" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Até
          <input name="to" type="date" className="mt-1 h-10 rounded-md border border-slate-300 px-3 text-slate-950" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Formato
          <select name="format" className="mt-1 h-10 rounded-md border border-slate-300 px-3 text-slate-950">
            <option value="csv">CSV</option>
            <option value="xlsx">XLSX</option>
          </select>
        </label>
        <Button className="mt-6">Exportar</Button>
      </form>
    </div>
  );
}
