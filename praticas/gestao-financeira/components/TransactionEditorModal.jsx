import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Button from "./Button";
import CategoryPicker from "./CategoryPicker";
import CurrencyInput from "./CurrencyInput";
import DatePicker from "./DatePicker";
import DescriptionInput from "./DescriptionInput";
import { colors } from "../constants/colors";
import { parseISODate, toISODate } from "../utils/formatters";

function formFromTransaction(transaction) {
  return {
    description: transaction.description,
    value: transaction.value,
    date: parseISODate(transaction.date),
    categoryId: transaction.categoryId,
  };
}

function toTransactionPayload(form) {
  return {
    ...form,
    date: toISODate(form.date),
  };
}

export default function TransactionEditorModal({
  visible,
  categories,
  transaction,
  onClose,
  onSave,
  onDelete,
}) {
  const valueInputRef = useRef();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (transaction) {
      setForm(formFromTransaction(transaction));
    }
  }, [transaction]);

  if (!form) {
    return null;
  }

  async function handleSave() {
    try {
      setSaving(true);
      await onSave(transaction.id, toTransactionPayload(form));
      onClose();
    } catch (error) {
      Alert.alert("Não foi possível editar", error.message);
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert("Excluir transação", "Deseja excluir este lançamento?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await onDelete(transaction.id);
            onClose();
          } catch (error) {
            Alert.alert("Não foi possível excluir", error.message);
          }
        },
      },
    ]);
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView contentContainerStyle={styles.content}>
              <Text style={styles.title}>Editar transação</Text>

              <DescriptionInput
                form={form}
                setForm={setForm}
                valueInputRef={valueInputRef}
              />
              <CurrencyInput
                form={form}
                setForm={setForm}
                valueInputRef={valueInputRef}
              />
              <DatePicker form={form} setForm={setForm} />
              <CategoryPicker
                categories={categories}
                form={form}
                setForm={setForm}
              />

              <View style={styles.actions}>
                <Button onPress={handleSave} disabled={saving}>
                  {saving ? "Salvando..." : "Salvar alterações"}
                </Button>
                <Button variant="danger" onPress={handleDelete}>
                  Excluir
                </Button>
                <Button variant="secondary" onPress={onClose}>
                  Cancelar
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </TouchableWithoutFeedback>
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
    maxHeight: "92%",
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
  actions: {
    gap: 10,
    marginTop: 8,
  },
});
