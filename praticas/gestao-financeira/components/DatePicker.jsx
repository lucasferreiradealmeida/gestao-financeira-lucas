import { Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import RNDateTimePicker from "@react-native-community/datetimepicker";
import { globalStyles } from "../styles/globalStyles";

export default function DatePicker({ form, setForm }) {
  const [showPicker, setShowPicker] = useState(false);

  const handleDateChange = (_, selectDate) => {
    setShowPicker(false);

    if (selectDate) {
      setForm({ ...form, date: selectDate });
    }
  };

  return (
    <View>
      <Text style={globalStyles.inputLabel}>Data</Text>
      <TouchableOpacity onPress={() => setShowPicker(true)}>
        <TextInput
          value={form.date.toLocaleDateString("pt-BR")}
          style={globalStyles.input}
          editable={false}
          pointerEvents="none"
        />
      </TouchableOpacity>

      {showPicker && (
        <RNDateTimePicker
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          value={form.date}
          onChange={handleDateChange}
        />
      )}
    </View>
  );
}
