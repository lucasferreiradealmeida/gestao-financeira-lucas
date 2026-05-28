import { useContext, useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Button from "../../components/Button";
import CategoryFormModal from "../../components/CategoryFormModal";
import CategoryPicker from "../../components/CategoryPicker";
import CurrencyInput from "../../components/CurrencyInput";
import DatePicker from "../../components/DatePicker";
import DescriptionInput from "../../components/DescriptionInput";
import { MoneyContext } from "../../contexts/GlobalState";
import { globalStyles } from "../../styles/globalStyles";
import { toISODate } from "../../utils/formatters";

function createInitialForm(categoryId = "") {
  return {
    description: "",
    value: 0,
    date: new Date(),
    categoryId,
  };
}

function toTransactionPayload(form) {
  return {
    ...form,
    date: toISODate(form.date),
  };
}

export default function AddTransactions() {
  const { categories, createTransaction, createCategory } =
    useContext(MoneyContext);
  const [form, setForm] = useState(createInitialForm(categories[0]?.id));
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const valueInputRef = useRef();
  const hasCategories = categories.length > 0;

  useEffect(() => {
    if (!form.categoryId && categories[0]?.id) {
      setForm((current) => ({ ...current, categoryId: categories[0].id }));
    }
  }, [categories, form.categoryId]);

  async function addTransaction() {
    try {
      setSaving(true);
      await createTransaction(toTransactionPayload(form));
      setForm(createInitialForm(categories[0]?.id));
      Alert.alert("Sucesso!", "Transação adicionada com sucesso!");
    } catch (error) {
      Alert.alert("Não foi possível salvar", error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateCategory(category) {
    const created = await createCategory(category);
    setForm((current) => ({ ...current, categoryId: created.id }));
  }

  return (
    <KeyboardAvoidingView style={globalStyles.screenContainer}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={globalStyles.content}>
          <View style={styles.form}>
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
            {hasCategories ? (
              <CategoryPicker
                categories={categories}
                form={form}
                setForm={setForm}
              />
            ) : (
              <Text style={globalStyles.secondaryText}>
                Nenhuma categoria carregada.
              </Text>
            )}
          </View>

          <Button onPress={addTransaction} disabled={saving || !hasCategories}>
            {saving ? "Salvando..." : "Adicionar"}
          </Button>
          <Button
            variant="secondary"
            onPress={() => setCategoryModalVisible(true)}
          >
            Nova categoria
          </Button>
        </ScrollView>
      </TouchableWithoutFeedback>

      <CategoryFormModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        onSubmit={handleCreateCategory}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
    marginBottom: 28,
    marginTop: 10,
  },
});
