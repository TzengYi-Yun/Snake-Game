import { useState } from "react"
import SingleGame from "./SingleGame"
import MultiGame from "./MultiGame"

export default function App() {
  const [mode, setMode] = useState(null)

  if (!mode) {
    return (
      <div style={styles.menu}>
        <h1>🐍 Snake Game</h1>

        <button onClick={() => setMode("single")}>
          單人模式
        </button>

        <button onClick={() => setMode("multi")}>
          雙人模式
        </button>
      </div>
    )
  }

  return (
    <>
      {mode === "single" && (
        <SingleGame goMenu={() => setMode(null)} />
      )}
      {mode === "multi" && (
        <MultiGame goMenu={() => setMode(null)} />
      )}
    </>
  )
}

const styles = {
  menu: {
    height: "100vh",
    background: "#999",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
  }
}