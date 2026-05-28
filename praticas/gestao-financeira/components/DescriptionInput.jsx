import { Text, TextInput, View } from "react-native";
import { globalStyles } from "../styles/globalStyles";

export default function DescriptionInput({ form, setForm, valueInputRef }) {
  return (
    <View>
      <Text style={globalStyles.inputLabel}>Descrição</Text>
      <TextInput
        value={form.description}
        returnKeyType="next"
        onChangeText={(description) => setForm({ ...form, description })}
        onSubmitEditing={() => valueInputRef?.current?.focus()}
        style={globalStyles.input}
      />
    </View>
  );
}
