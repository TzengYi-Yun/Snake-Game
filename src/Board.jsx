export default function Board({ snake, food, size, walls = [] }) {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${size}, 20px)`
        }}
      >
        {[...Array(size * size)].map((_, i) => {
          const x = i % size
          const y = Math.floor(i / size)
  
          const isSnake = snake.some(
            s => s[0] === x && s[1] === y
          )
  
          const isFood =
            food && food[0] === x && food[1] === y
  
          const isWall = walls.some(
            w => w[0] === x && w[1] === y
          )
  
          return (
            <div
              key={i}
              style={{
                width: 20,
                height: 20,
                border: "1px solid #222",
                background: isWall
                  ? "gray"
                  : isFood
                  ? "red"
                  : isSnake
                  ? "lime"
                  : "#111"
              }}
            />
          )
        })}
      </div>
    )
  }