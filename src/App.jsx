import './App.css'
import { useState, useEffect, useRef } from "react";

const API_KEY = 'b1073b21f673a9ff9adc6b0dc5db73c6'

function App() {

  const [clima, setClima] = useState(null)
  const [cidade, setCidade] = useState('')
  const canvasRef = useRef(null)

  async function buscarClima() {
    const resposta = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${API_KEY}&units=metric&lang=pt_br`
    )
    const dados = await resposta.json()
    console.log(dados)

    if (dados.cod !== 200) {
      alert('Cidade não encontrada')
      return
    }

    setClima(dados)
  }

  function getBackground(id) {
      if (id >= 200 && id < 300) return 'linear-gradient(135deg, #1a1a2e, #4a0080)'
      if (id >= 300 && id < 600) return 'linear-gradient(135deg, #1a1a2e, #0066cc)'
      if (id >= 600 && id < 700) return 'linear-gradient(135deg, #d0e8f0, #ffffff)'
      if (id === 800) return 'linear-gradient(135deg, #f0a500, #ff6600)'
      return 'linear-gradient(135deg, #2c2c2c, #555555)'
    }

  useEffect(() => {
    if (!clima) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const id = clima.weather[0].id
    const ehChuva = id >= 300 && id < 600
    const ehNeve = id >= 600 && id < 700

    if (!ehChuva && !ehNeve) return

    const particulas = []
    for (let i = 0; i < 150; i++) {
      particulas.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        velocidade: ehChuva ? 8 + Math.random() * 6 : 1 + Math.random() * 2,
        tamanho: ehChuva ? 2: 4
      })
    }

    let animacao

    function desenhar() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particulas.forEach(p => {
        ctx.beginPath()
        if (ehChuva) {
          ctx.strokeStyle = 'rgba(174, 214, 241, 0.6)'
          ctx.lineWidth = 1
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + 1, p.y + 10)
          ctx.stroke()
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
          ctx.arc(p.x, p.y, p.tamanho, 0, Math.PI * 2)
        }
        p.y += p.velocidade
        if (p.y > canvas.height) {
          p.y = 0
          p.x = Math.random() * canvas.width
        }
      })
      animacao = requestAnimationFrame(desenhar)
    }
    desenhar()

    return () => cancelAnimationFrame(animacao)
  }, [clima])
    

  return(
    <div className="container"
    style={{background: clima ? getBackground(clima.weather[0].id): '#1a1a2e'}}>
      
      <canvas ref={canvasRef} style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
      }}></canvas>

      <h1>Clima do Mundo</h1>
      <input
      onKeyDown={(e) => e.key === 'Enter' && buscarClima()}
      type="text"
      placeholder="Qual Cidade?"
      value={cidade}
      onChange={(e) => setCidade(e.target.value)}>

      </input>
      <button onClick={buscarClima}>Buscar</button>

     {clima && (
      <div className="card">
        <h2>{clima.name}</h2>
        <p className='temperatura'>{Math.round(clima.main.temp)}°C</p>
        <p>Umidade: {clima.main.humidity}%</p>
        <p>{clima.weather[0].description}</p>
      </div>
    )}

    </div>
  )
}

export default App