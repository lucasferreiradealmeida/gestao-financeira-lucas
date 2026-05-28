import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Button from "./Button";
import { colors } from "../constants/colors";
import { globalStyles } from "../styles/globalStyles";
import { slugify } from "../utils/formatters";

const initialForm = {
  name: "",
  displayName: "",
  icon: "category",
  background: "#FFB6B6",
  isIncome: false,
};

const swatches = [
  "#FFB6B6",
  "#DEA17B",
  "#E6E088",
  "#AB8FBE",
  "#82C9DE",
  "#37BF81",
];

export default function CategoryFormModal({ visible, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      setForm(initialForm);
      setSaving(false);
    }
  }, [visible]);

  function setDisplayName(displayName) {
    setForm((current) => ({
      ...current,
      displayName,
      name: current.name ? current.name : slugify(displayName),
    }));
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit() {
    try {
      setSaving(true);
      await onSubmit(form);
      onClose();
    } catch (error) {
      Alert.alert("Não foi possível salvar", error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.title}>Nova categoria</Text>

            <View>
              <Text style={globalStyles.inputLabel}>Nome de exibição</Text>
              <TextInput
                value={form.displayName}
                onChangeText={setDisplayName}
                style={globalStyles.input}
              />
            </View>

            <View>
              <Text style={globalStyles.inputLabel}>Nome interno</Text>
              <TextInput
                value={form.name}
                autoCapitalize="none"
                onChangeText={(name) => updateField("name", name)}
                style={globalStyles.input}
              />
            </View>

            <View>
              <Text style={globalStyles.inputLabel}>Ícone MaterialIcons</Text>
              <TextInput
                value={form.icon}
                autoCapitalize="none"
                onChangeText={(icon) => updateField("icon", icon)}
                style={globalStyles.input}
              />
            </View>

            <View>
              <Text style={globalStyles.inputLabel}>Cor</Text>
              <View style={styles.swatches}>
                {swatches.map((swatch) => (
                  <TouchableOpacity
                    key={swatch}
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      form.background === swatch && styles.activeSwatch,
                    ]}
                    onPress={() => updateField("background", swatch)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.switchLine}>
              <Text style={globalStyles.primaryText}>Categoria de receita</Text>
              <Switch
                value={form.isIncome}
                onValueChange={(isIncome) => updateField("isIncome", isIncome)}
                thumbColor={colors.primaryContrast}
                trackColor={{ true: colors.primary, false: colors.inactive }}
              />
            </View>

            <View style={styles.actions}>
              <Button variant="secondary" onPress={onClose}>
                Cancelar
              </Button>
              <Button onPress={handleSubmit} disabled={saving}>
                {saving ? "Salvando..." : "Salvar"}
              </Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },
  modal: {
    maxHeight: "90%",
    borderRadius: 8,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  content: {
    gap: 12,
    padding: 16,
  },
  title: {
    color: colors.primaryText,
    fontSize: 20,
    fontWeight: "700",
  },
  swatches: {
    flexDirection: "row",
    gap: 10,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderColor: colors.border,
    borderWidth: 1,
  },
  activeSwatch: {
    borderColor: colors.primaryText,
    borderWidth: 3,
  },
  switchLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  actions: {
    gap: 10,
  },
});
