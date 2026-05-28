import { useContext, useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import Button from "../components/Button";
import { colors } from "../constants/colors";
import { MoneyContext } from "../contexts/GlobalState";
import { globalStyles } from "../styles/globalStyles";

export default function Login() {
  const router = useRouter();
  const { user, login, loading, apiError } = useContext(MoneyContext);
  const [form, setForm] = useState({
    email: "aluno@iesb.com.br",
    password: "123456",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/(tabs)");
    }
  }, [router, user]);

  async function handleLogin() {
    try {
      setSubmitting(true);
      await login(form);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Acesso negado", error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function updateFormField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <KeyboardAvoidingView style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Money</Text>
            <Text style={styles.subtitle}>Gestão financeira</Text>
          </View>

          <View style={styles.form}>
            <View>
              <Text style={globalStyles.inputLabel}>E-mail</Text>
              <TextInput
                value={form.email}
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(email) => updateFormField("email", email)}
                style={globalStyles.input}
              />
            </View>

            <View>
              <Text style={globalStyles.inputLabel}>Senha</Text>
              <TextInput
                value={form.password}
                secureTextEntry
                onChangeText={(password) => updateFormField("password", password)}
                style={globalStyles.input}
              />
            </View>

            {apiError ? (
              <Text style={styles.apiError}>API: {apiError}</Text>
            ) : null}

            <Button onPress={handleLogin} disabled={loading || submitting}>
              {submitting ? "Entrando..." : "Entrar"}
            </Button>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 32,
  },
  header: {
    gap: 4,
  },
  title: {
    color: colors.primary,
    fontSize: 42,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.primaryText,
    fontSize: 18,
  },
  form: {
    gap: 14,
  },
  apiError: {
    color: colors.negativesText,
    fontSize: 13,
  },
});
