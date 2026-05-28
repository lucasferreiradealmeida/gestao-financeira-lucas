import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { colors } from "../constants/colors";

const fallbackCategory = {
  icon: "category",
  background: colors.inactive,
};

export default function CategoryItem({ category }) {
  const categoryConfig = category ?? fallbackCategory;

  return (
    <View
      style={[
        styles.background,
        { backgroundColor: categoryConfig.background ?? colors.inactive },
      ]}
    >
      <MaterialIcons
        name={categoryConfig.icon ?? fallbackCategory.icon}
        size={24}
        color={colors.primaryContrast}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});
