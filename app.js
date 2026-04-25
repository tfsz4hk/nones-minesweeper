import { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function App() {
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(8);
  const [bombs, setBombs] = useState(10);
  const [grid, setGrid] = useState([]);

  const generateBoard = () => {
    let newGrid = [];

    for (let r = 0; r < rows; r++) {
      let row = [];
      for (let c = 0; c < cols; c++) {
        row.push({ row: r, col: c, isBomb: false, count: 0 });
      }
      newGrid.push(row);
    }

    let placed = 0;
    while (placed < bombs) {
      let r = Math.floor(Math.random() * rows);
      let c = Math.floor(Math.random() * cols);

      if (!newGrid[r][c].isBomb) {
        newGrid[r][c].isBomb = true;
        placed++;
      }
    }

    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],          [0, 1],
      [1, -1], [1, 0], [1, 1],
    ];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (newGrid[r][c].isBomb) continue;

        let count = 0;

        directions.forEach(([dr, dc]) => {
          let nr = r + dr;
          let nc = c + dc;

          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            newGrid[nr][nc].isBomb
          ) {
            count++;
          }
        });

        newGrid[r][c].count = count;
      }
    }

    setGrid(newGrid);
  };

  const renderCell = ({ item }) => (
    <View style={styles.cell}>
      <Text style={styles.cellText}>
        {item.isBomb ? "💣" : item.count !== 0 ? item.count : ""}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minesweeper</Text>

      <FlatList
        data={grid.flat()}
        keyExtractor={(_, i) => i.toString()}
        numColumns={cols}
        renderItem={renderCell}
      />

      <Text>Rows:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(rows)}
        onChangeText={(v) => setRows(Number(v))}
      />

      <Text>Columns:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(cols)}
        onChangeText={(v) => setCols(Number(v))}
      />

      <Text>Bombs:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(bombs)}
        onChangeText={(v) => setBombs(Number(v))}
      />

      <TouchableOpacity style={styles.button} onPress={generateBoard}>
        <Text style={styles.buttonText}>REGENERATE</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },

  cell: {
    width: 32,
    height: 32,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  cellText: { fontSize: 14 },

  input: {
    borderWidth: 1,
    padding: 8,
    marginVertical: 5,
  },

  button: {
    backgroundColor: "#007bff",
    padding: 12,
    marginTop: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});