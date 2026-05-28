import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "../constants/colors";
import { formatCurrency } from "../utils/formatters";

function polarToCartesian(center, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;

  return {
    x: center + radius * Math.cos(angleInRadians),
    y: center + radius * Math.sin(angleInRadians),
  };
}

function describeArc(center, radius, startAngle, endAngle) {
  const start = polarToCartesian(center, radius, endAngle);
  const end = polarToCartesian(center, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    `M ${center} ${center}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function createSlices(data, total) {
  let nextStartAngle = 0;

  return data.map((item) => {
    const angle = (item.value / total) * 360;
    const endAngle = nextStartAngle + angle;
    const path = describeArc(90, 80, nextStartAngle, endAngle);
    nextStartAngle = endAngle;

    return { ...item, path };
  });
}

export default function PieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Sem despesas para o gráfico.</Text>
      </View>
    );
  }

  const slices = createSlices(data, total);

  return (
    <View style={styles.container}>
      <Svg width={180} height={180} viewBox="0 0 180 180">
        {data.length === 1 ? (
          <Circle
            cx={90}
            cy={90}
            r={80}
            fill={data[0].category.background}
            stroke={colors.surface}
            strokeWidth={2}
          />
        ) : (
          slices.map((item) => (
            <Path
              key={item.category.id}
              d={item.path}
              fill={item.category.background}
              stroke={colors.surface}
              strokeWidth={2}
            />
          ))
        )}
      </Svg>

      <View style={styles.legend}>
        {data.map((item) => (
          <View key={item.category.id} style={styles.legendItem}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: item.category.background },
              ]}
            />
            <Text style={styles.legendText} numberOfLines={1}>
              {item.category.displayName}
            </Text>
            <Text style={styles.legendValue}>{formatCurrency(item.value)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 12,
  },
  legend: {
    width: "100%",
    gap: 6,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    flex: 1,
    color: colors.primaryText,
  },
  legendValue: {
    color: colors.primaryText,
    fontWeight: "600",
  },
  empty: {
    padding: 16,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  emptyText: {
    color: colors.secondaryText,
    textAlign: "center",
  },
});
