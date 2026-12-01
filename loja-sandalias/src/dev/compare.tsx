// Ferramenta de desenvolvimento: foto de referência ao lado do render 3D.
// Uso: /compare.html?m=<modelo>&v=<vista>&pair=1
import ReactDOM from 'react-dom/client'
import '../index.css'
import { getModel, models } from '../data/models'
import { SandalViewer } from '../three/SandalViewer'

const q = new URLSearchParams(location.search)
const m = getModel(q.get('m') ?? '') ?? models[0]
const view = (q.get('v') ?? 'foto') as 'foto'
const onlyRender = q.get('only') === '1'
ReactDOM.createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'flex', width: '100vw', height: '100vh' }}>
    {!onlyRender && <img src={'/' + m.images[0]} style={{ width: '50%', height: '100%', objectFit: 'contain', background: '#fff' }} />}
    <div className="viewer-bg" style={{ width: onlyRender ? '100%' : '50%', height: '100%' }}>
      <SandalViewer config={{ modelId: m.id, ...m.defaults }} pair={q.get('pair') !== '0'} initialView={view} interactive={false} className="h-full w-full" />
    </div>
  </div>,
)
