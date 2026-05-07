import { useEffect, useState } from "react"
import Board from "./Board"

const SIZE = 15

export default function MultiGame() {
  const [status, setStatus] = useState("PLAYING")

  const [snake1, setSnake1] = useState([[3, 7]])
  const [snake2, setSnake2] = useState([[11, 7]])

  const [dir1, setDir1] = useState("RIGHT")
  const [dir2, setDir2] = useState("LEFT")

  const [food, setFood] = useState([7, 7])

  const [winner, setWinner] = useState(null)

  // =====================
  // keyboard
  // =====================
  useEffect(() => {
    function key(e) {
      if (status !== "PLAYING") return

      // P1 WASD
      if (e.key === "w" && dir1 !== "DOWN") setDir1("UP")
      if (e.key === "s" && dir1 !== "UP") setDir1("DOWN")
      if (e.key === "a" && dir1 !== "RIGHT") setDir1("LEFT")
      if (e.key === "d" && dir1 !== "LEFT") setDir1("RIGHT")

      // P2 arrows
      if (e.key === "ArrowUp" && dir2 !== "DOWN") setDir2("UP")
      if (e.key === "ArrowDown" && dir2 !== "UP") setDir2("DOWN")
      if (e.key === "ArrowLeft" && dir2 !== "RIGHT") setDir2("LEFT")
      if (e.key === "ArrowRight" && dir2 !== "LEFT") setDir2("RIGHT")
    }

    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [status, dir1, dir2])

  // =====================
  // game loop（共用）
  // =====================
  useEffect(() => {
    if (status !== "PLAYING") return

    const t = setInterval(step, 150)
    return () => clearInterval(t)
  }, [status, snake1, snake2, dir1, dir2])

  function step() {
    const newS1 = move(snake1, dir1)
    const newS2 = move(snake2, dir2)

    const h1 = newS1[0]
    const h2 = newS2[0]

    // food
    if (same(h1, food) || same(h2, food)) {
      setFood(randomFood())
    }

    // 💀 判定死亡
    const p1Dead =
      crash(h1, newS1) || hit(h1, snake2)

    const p2Dead =
      crash(h2, newS2) || hit(h2, snake1)

    if (p1Dead || p2Dead) {
      setStatus("OVER")

      if (p1Dead && !p2Dead) setWinner("P2")
      else if (p2Dead && !p1Dead) setWinner("P1")
      else setWinner("DRAW")

      return
    }

    setSnake1(newS1)
    setSnake2(newS2)
  }

  // =====================
  function move(snake, dir) {
    const newSnake = [...snake]
    const head = [...newSnake[0]]

    if (dir === "UP") head[1]--
    if (dir === "DOWN") head[1]++
    if (dir === "LEFT") head[0]--
    if (dir === "RIGHT") head[0]++

    newSnake.unshift(head)
    newSnake.pop()

    return newSnake
  }

  function crash(h, snake) {
    if (
      h[0] < 0 ||
      h[1] < 0 ||
      h[0] >= SIZE ||
      h[1] >= SIZE
    ) return true

    for (let i = 1; i < snake.length; i++) {
      if (same(h, snake[i])) return true
    }

    return false
  }

  function hit(h, snake) {
    return snake.some(p => same(p, h))
  }

  function same(a, b) {
    return a[0] === b[0] && a[1] === b[1]
  }

  function randomFood() {
    return [
      Math.floor(Math.random() * SIZE),
      Math.floor(Math.random() * SIZE)
    ]
  }

  // =====================
  // GAME OVER
  // =====================
  if (status === "OVER") {
    return (
      <div style={styles.over}>
        <h1>💀 Game Over</h1>
        <h2>Winner: {winner}</h2>

        <button onClick={() => {
          setSnake1([[3, 7]])
          setSnake2([[11, 7]])
          setDir1("RIGHT")
          setDir2("LEFT")
          setFood([7, 7])
          setWinner(null)
          setStatus("PLAYING")
        }}>
          🔁 再玩一次
        </button>
      </div>
    )
  }

  // =====================
  // 🎮 UI（雙視角）
  // =====================
  return (
    <div style={styles.wrapper}>
      <h2>P1 WASD ｜ P2 Arrow</h2>

      <div style={styles.split}>
        {/* 👈 P1視角 */}
        <div style={styles.panel}>
          <h3>P1 View</h3>
          <Board snake={snake1} food={food} size={SIZE} />
        </div>

        {/* 👉 P2視角 */}
        <div style={styles.panel}>
          <h3>P2 View</h3>
          <Board snake={snake2} food={food} size={SIZE} />
        </div>
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    background: "#aaa",
    minHeight: "100vh",
    textAlign: "center"
  },

  split: {
    display: "flex",
    justifyContent: "center",
    gap: 40,
    marginTop: 20
  },

  panel: {
    background: "#111",
    padding: 10,
    borderRadius: 10,
    color: "white"
  },

  over: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
  }
}