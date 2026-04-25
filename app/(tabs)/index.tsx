import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Cell = {
  row: number;
  col: number;
  isBomb: boolean;
  count: number;
};

export default function App() {
  const [rowsInput, setRowsInput] = useState<string>("8");
  const [colsInput, setColsInput] = useState<string>("8");
  const [bombsInput, setBombsInput] = useState<string>("10");
  const [grid, setGrid] = useState<Cell[][]>([]);
  const previewRows = useMemo(() => {
    const parsed = Number(rowsInput);
    return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
  }, [rowsInput]);
  const previewCols = useMemo(() => {
    const parsed = Number(colsInput);
    return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
  }, [colsInput]);
  const maxBombs = useMemo(
    () => Math.max(0, previewRows * previewCols - 1),
    [previewRows, previewCols]
  );

  const generateBoard = (): void => {
    const parsedRows = Number(rowsInput);
    const parsedCols = Number(colsInput);
    const parsedBombs = Number(bombsInput);
    const safeRows = Number.isFinite(parsedRows) && parsedRows > 0 ? Math.floor(parsedRows) : 1;
    const safeCols = Number.isFinite(parsedCols) && parsedCols > 0 ? Math.floor(parsedCols) : 1;
    const safeBombs = Math.min(
      Math.max(0, Number.isFinite(parsedBombs) ? Math.floor(parsedBombs) : 0),
      safeRows * safeCols - 1
    );
    const newGrid: Cell[][] = [];

    for (let r = 0; r < safeRows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < safeCols; c++) {
        row.push({ row: r, col: c, isBomb: false, count: 0 });
      }
      newGrid.push(row);
    }

    let placed = 0;
    while (placed < safeBombs) {
      const r = Math.floor(Math.random() * safeRows);
      const c = Math.floor(Math.random() * safeCols);

      if (!newGrid[r][c].isBomb) {
        newGrid[r][c].isBomb = true;
        placed++;
      }
    }

    const directions: number[][] = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1], [1, 0], [1, 1],
    ];

    for (let r = 0; r < safeRows; r++) {
      for (let c = 0; c < safeCols; c++) {
        if (newGrid[r][c].isBomb) continue;

        let count = 0;

        directions.forEach(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;

          if (
            nr >= 0 &&
            nr < safeRows &&
            nc >= 0 &&
            nc < safeCols &&
            newGrid[nr][nc].isBomb
          ) {
            count++;
          }
        });

        newGrid[r][c].count = count;
      }
    }

    setGrid(newGrid);
    setRowsInput(String(safeRows));
    setColsInput(String(safeCols));
    setBombsInput(String(safeBombs));
  };

  useEffect(() => {
    generateBoard();
  }, []);

  const renderCell = ({ item }: { item: Cell }) => {
    return (
      <View style={styles.cell}>
        <Text style={styles.cellText}>
          {item.isBomb ? "💣" : item.count !== 0 ? item.count : ""}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minesweeper</Text>

      <View style={styles.boardContainer}>
        <FlatList
          key={`board-cols-${previewCols}`}
          data={grid.flat()}
          keyExtractor={(_, index) => index.toString()}
          numColumns={previewCols}
          renderItem={renderCell}
          scrollEnabled={false}
        />
      </View>

      <Text>Rows:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={rowsInput}
        onChangeText={setRowsInput}
      />

      <Text>Columns:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={colsInput}
        onChangeText={setColsInput}
      />

      <Text>Bombs:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={bombsInput}
        onChangeText={setBombsInput}
      />
      <Text style={styles.hint}>Max bombs for current board: {maxBombs}</Text>

      <TouchableOpacity style={styles.button} onPress={generateBoard}>
        <Text style={styles.buttonText}>REGENERATE</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 40,
    backgroundColor: "#f2f2f2", 
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },

  cell: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#999",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e0e0e0", 
  },

  cellText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  boardContainer: {
    alignItems: "center",
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    padding: 8,
    marginVertical: 5,
    backgroundColor: "#fff",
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
  hint: {
    marginTop: 4,
    color: "#555",
  },
});