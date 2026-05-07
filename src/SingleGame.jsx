import { useEffect, useState } from "react"
import Board from "./Board"

const SIZE = 15

export default function SingleGame() {
  const [status, setStatus] = useState("READY")

  const [playerName, setPlayerName] = useState("")
  const [score, setScore] = useState(0)

  const [snake, setSnake] = useState([[7, 7]])
  const [food, setFood] = useState([5, 5])
  const [dir, setDir] = useState("RIGHT")

  const [lb, setLb] = useState(
    JSON.parse(localStorage.getItem("lb") || "[]")
  )

  // =====================
  // 鍵盤控制（防滾動）
  // =====================
  useEffect(() => {
    function key(e) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault()
      }

      if (status !== "PLAYING") return

      if (e.key === "ArrowUp" && dir !== "DOWN") setDir("UP")
      if (e.key === "ArrowDown" && dir !== "UP") setDir("DOWN")
      if (e.key === "ArrowLeft" && dir !== "RIGHT") setDir("LEFT")
      if (e.key === "ArrowRight" && dir !== "LEFT") setDir("RIGHT")
    }

    window.addEventListener("keydown", key, { passive: false })
    return () => window.removeEventListener("keydown", key)
  }, [status, dir])

  // =====================
  // 遊戲 loop
  // =====================
  useEffect(() => {
    if (status !== "PLAYING") return

    const t = setInterval(move, 180)
    return () => clearInterval(t)
  }, [status, snake, dir])

  function move() {
    const newSnake = [...snake]
    const head = [...newSnake[0]]

    if (dir === "UP") head[1]--
    if (dir === "DOWN") head[1]++
    if (dir === "LEFT") head[0]--
    if (dir === "RIGHT") head[0]++

    if (
      head[0] < 0 ||
      head[1] < 0 ||
      head[0] >= SIZE ||
      head[1] >= SIZE
    ) {
      endGame()
      return
    }

    newSnake.unshift(head)

    if (head[0] === food[0] && head[1] === food[1]) {
      setScore(s => s + 1)
      setFood(randomFood())
    } else {
      newSnake.pop()
    }

    setSnake(newSnake)
  }

  function randomFood() {
    return [
      Math.floor(Math.random() * SIZE),
      Math.floor(Math.random() * SIZE)
    ]
  }

  // =====================
  // Game Over
  // =====================
  function endGame() {
    setStatus("OVER")

    const newLb = [
      ...lb,
      { name: playerName, score }
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)

    setLb(newLb)
    localStorage.setItem("lb", JSON.stringify(newLb))
  }

  // =====================
  // 🟡 READY
  // =====================
  if (status === "READY") {
    return (
      <div style={styles.ready}>
        <h1>🐍 Snake Game</h1>

        <input
          value={playerName}
          onChange={e => setPlayerName(e.target.value)}
          placeholder="輸入名字"
          style={styles.input}
        />

        <button
          style={styles.btn}
          disabled={!playerName}
          onClick={() => setStatus("PLAYING")}
        >
          🎮 開始遊戲
        </button>
      </div>
    )
  }

  // =====================
  // 💀 GAME OVER
  // =====================
  if (status === "OVER") {
    return (
      <div style={styles.over}>
        <h1>💀 Game Over</h1>
        <h2>{playerName} - {score}</h2>

        {/* 🏆 LEADERBOARD */}
        <div style={styles.lbBox}>
          <h2 style={styles.lbTitle}>🏆 Leaderboard</h2>

          {lb.map((p, i) => (
            <div
              key={i}
              style={{
                ...styles.lbCard,
                ...rankStyle(i)
              }}
            >
              <div style={styles.rank}>
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
              </div>

              <div style={styles.name}>
                {p.name}
              </div>

              <div style={styles.barWrap}>
                <div
                  style={{
                    ...styles.bar,
                    width: `${Math.min(p.score * 10, 100)}%`
                  }}
                />
              </div>

              <div style={styles.score}>
                {p.score}
              </div>
            </div>
          ))}

          <button
            style={styles.clearBtn}
            onClick={() => {
              localStorage.removeItem("lb")
              setLb([])
            }}
          >
            🧹 清空排行榜
          </button>
        </div>

        {/* 按鈕 */}
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={styles.btn} onClick={() => {
            setSnake([[7, 7]])
            setScore(0)
            setDir("RIGHT")
            setFood([5, 5])
            setStatus("PLAYING")
          }}>
            🔁 再玩一次
          </button>

          <button style={styles.btn} onClick={() => {
            setSnake([[7, 7]])
            setScore(0)
            setDir("RIGHT")
            setFood([5, 5])
            setPlayerName("")
            setStatus("READY")
          }}>
            👤 換人玩
          </button>
        </div>
      </div>
    )
  }

  // =====================
  // 🎮 GAME
  // =====================
  return (
    <div style={styles.game}>
      <h2>{playerName} | Score: {score}</h2>

      <div style={styles.center}>
        <div style={styles.board}>
          <Board snake={snake} food={food} size={SIZE} />
        </div>
      </div>
    </div>
  )
}

// =====================
// 🎨 STYLE
// =====================
const styles = {
  game: {
    background: "#bdbdbd",
    minHeight: "100vh",
    textAlign: "center"
  },

  center: {
    display: "flex",
    justifyContent: "center",
    marginTop: 20
  },

  board: {
    background: "#111",
    padding: 10,
    borderRadius: 12
  },

  ready: {
    height: "100vh",
    background: "#999",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
  },

  over: {
    minHeight: "100vh",
    background: "#777",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },

  input: {
    padding: 10,
    marginBottom: 10
  },

  btn: {
    padding: "10px 20px",
    marginTop: 10,
    borderRadius: 8,
    border: "none",
    cursor: "pointer"
  },

  // leaderboard
  lbBox: {
    width: 360,
    marginTop: 20
  },

  lbTitle: {
    marginBottom: 10
  },

  lbCard: {
    display: "grid",
    gridTemplateColumns: "50px 1fr 1fr 50px",
    alignItems: "center",
    gap: 10,
    padding: "12px",
    marginBottom: 10,
    borderRadius: 12,
    background: "#1f1f1f",
    color: "white"
  },

  rank: {
    fontSize: 18,
    fontWeight: "bold"
  },

  name: {
    fontWeight: "bold"
  },

  barWrap: {
    height: 6,
    background: "#444",
    borderRadius: 4,
    overflow: "hidden"
  },

  bar: {
    height: "100%",
    background: "#00ff88"
  },

  score: {
    textAlign: "right"
  },

  clearBtn: {
    marginTop: 10,
    padding: "6px 12px",
    background: "#ff4d4d",
    color: "white",
    border: "none",
    borderRadius: 6
  }
}

// =====================
function rankStyle(i) {
  if (i === 0) return {
    background: "linear-gradient(90deg,#FFD700,#fff3a0)",
    color: "#000"
  }
  if (i === 1) return {
    background: "linear-gradient(90deg,#C0C0C0,#eee)",
    color: "#000"
  }
  if (i === 2) return {
    background: "linear-gradient(90deg,#CD7F32,#e6b17a)",
    color: "#000"
  }
  return {}
}