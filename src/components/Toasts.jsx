import { useEffect } from 'react'
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
const icons = { success: CheckCircle2, warning: AlertTriangle, error: XCircle, info: Info }
const colors = { success: 'border-emerald-200 bg-emerald-50 text-emerald-800', warning: 'border-amber-200 bg-amber-50 text-amber-800', error: 'border-rose-200 bg-rose-50 text-rose-800', info: 'border-sky-200 bg-sky-50 text-sky-800' }
export default function Toasts() {
  const { toasts, dismissToast } = useAppStore()
  useEffect(() => { const timer = setInterval(() => toasts[0] && Date.now() - toasts[0].at > 4200 && dismissToast(toasts[0].id), 800); return () => clearInterval(timer) }, [toasts, dismissToast])
  return <div className="fixed right-4 top-4 z-50 space-y-3">{toasts.map((t) => { const Icon = icons[t.type] || Info; return <div key={t.id} className={`w-80 rounded-2xl border p-4 shadow-xl backdrop-blur animate-fade-in ${colors[t.type] || colors.info}`}><div className="flex gap-3"><Icon className="mt-0.5 h-5 w-5"/><div className="flex-1"><p className="font-bold">{t.title}</p><p className="text-sm opacity-80">{t.message}</p></div><button onClick={() => dismissToast(t.id)}><X className="h-4 w-4"/></button></div></div>})}</div>
}
