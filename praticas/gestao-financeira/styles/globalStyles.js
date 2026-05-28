import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const globalStyles = StyleSheet.create({
  screenContainer: {
    display: "flex",
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderColor: colors.secondaryText,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: colors.surface,
    color: colors.primaryText,
    flexGrow: 1,
  },
  inputLabel: {
    fontSize: 16,
    color: colors.primaryText,
    marginBottom: 4,
  },
  line: {
    backgroundColor: colors.secondaryText,
    height: 1,
    opacity: 0.35,
    marginBottom: 4,
  },
  primaryText: {
    fontSize: 16,
    color: colors.primaryText,
  },
  secondaryText: {
    fontSize: 12,
    color: colors.secondaryText,
  },
  positiveText: {
    fontSize: 16,
    color: colors.positiveText,
    fontWeight: "600",
  },
  negativeText: {
    fontSize: 16,
    color: colors.negativesText,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    color: colors.primaryText,
    fontWeight: "700",
  },
  mutedBox: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: colors.surface,
    padding: 12,
  },
});
