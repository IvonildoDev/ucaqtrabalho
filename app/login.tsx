import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [operator, setOperator] = useState('');
  const [auxiliary, setAuxiliary] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    // Salva dados do login
    await AsyncStorage.setItem('userData', JSON.stringify({
      operator,
      auxiliary,
      unidade: 'UCAQ-02',
      placa: 'PLL-9B18',
    }));
    router.replace('/home');
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <FontAwesome name="truck" size={40} color="#3B82F6" />
      </View>
      <Text style={styles.title}>Bem-vindo</Text>
      <Text style={styles.subtitle}>Acesse para gerenciar as unidades e placas.</Text>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Nome do Operador</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Digite o nome do operador"
            placeholderTextColor="#A3A3A3"
            value={operator}
            onChangeText={setOperator}
          />
          <FontAwesome name="user" size={20} color="#3B82F6" style={styles.inputIcon} />
        </View>
        <Text style={styles.label}>Nome do Auxiliar</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Digite o nome do auxiliar"
            placeholderTextColor="#A3A3A3"
            value={auxiliary}
            onChangeText={setAuxiliary}
          />
          <FontAwesome name="user" size={20} color="#3B82F6" style={styles.inputIcon} />
        </View>
      </View>
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
      <View style={styles.vehicleCard}>
        <Text style={styles.vehicleTitle}>Veículo Atribuído</Text>
        <View style={styles.vehicleRow}>
          <FontAwesome name="building" size={18} color="#3B82F6" />
          <Text style={styles.vehicleText}>Unidade</Text>
          <Text style={styles.vehicleValue}>UCAQ-02</Text>
        </View>
        <View style={styles.vehicleRow}>
          <FontAwesome name="id-badge" size={18} color="#3B82F6" />
          <Text style={styles.vehicleText}>Placa</Text>
          <Text style={styles.vehicleValue}>PLL-9B18</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101926',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  iconCircle: {
    backgroundColor: '#172133',
    borderRadius: 50,
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#A3A3A3',
    fontSize: 14,
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 4,
    marginTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#172133',
    borderRadius: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    color: '#fff',
    padding: 12,
    fontSize: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  button: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  vehicleCard: {
    backgroundColor: '#172133',
    borderRadius: 12,
    padding: 16,
    marginTop: 32,
    width: '100%',
  },
  vehicleTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 12,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  vehicleText: {
    color: '#A3A3A3',
    marginLeft: 8,
    marginRight: 8,
    fontSize: 14,
  },
  vehicleValue: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
