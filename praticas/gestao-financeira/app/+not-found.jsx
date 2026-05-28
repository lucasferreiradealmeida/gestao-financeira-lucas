import { Text, View } from "react-native";
import { globalStyles } from "../styles/globalStyles";

export default function NotFoundScreen() {
  return (
    <View style={globalStyles.screenContainer}>
      <View style={globalStyles.content}>
        <Text style={globalStyles.primaryText}>Tela não encontrada</Text>
      </View>
    </View>
  );
}
