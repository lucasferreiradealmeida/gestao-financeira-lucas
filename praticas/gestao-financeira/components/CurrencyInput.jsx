import { Text, TextInput, View } from "react-native";
import { globalStyles } from "../styles/globalStyles";
import { formatCurrency } from "../utils/formatters";

export default function CurrencyInput({ form, setForm, valueInputRef }) {
  const handleCurrencyChange = (text) => {
    const digits = text.replace(/\D/g, "");
    const amount = digits ? parseFloat(digits) / 100 : 0;

    setForm({ ...form, value: amount });
  };

  return (
    <View>
      <Text style={globalStyles.inputLabel}>Valor</Text>
      <TextInput
        ref={valueInputRef}
        value={formatCurrency(form.value)}
        onChangeText={handleCurrencyChange}
        keyboardType="numeric"
        style={globalStyles.input}
      />
    </View>
  );
}
