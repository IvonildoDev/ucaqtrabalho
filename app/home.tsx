import { FontAwesome } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen() {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [timeline, setTimeline] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [tipoAbastecimento, setTipoAbastecimento] = useState('');
  const [userData, setUserData] = useState({ operator: '', auxiliary: '', unidade: '', placa: '' });

  // Status options
  const statusOptions = [
    '',
    'Deslocamento',
    'Seguindo para atendimento',
    'Operação concluída no poço',
    'Seguindo para outro atendimento',
    'Aguardo',
    'Abastecimento',
    'Manutenção',
  ];

  // Modal logic
  const openModal = (type: string) => {
    setModalType(type);
    setModalVisible(true);
  };

  // Load user data from AsyncStorage (saved at login)
  useEffect(() => {
    const loadUser = async () => {
      try {
        const raw = await AsyncStorage.getItem('userData');
        if (raw) {
          const parsed = JSON.parse(raw);
          setUserData({
            operator: parsed.operator || '',
            auxiliary: parsed.auxiliary || '',
            unidade: parsed.unidade || '',
            placa: parsed.placa || '',
          });
        }
      } catch (e) {
        // ignore
      }
    };
    loadUser();
  }, []);
  const closeModal = () => {
    setModalVisible(false);
    setOrigem('');
    setDestino('');
    setTipoAbastecimento('');
  };

  // Enviar status
  const sendStatus = () => {
    let extraMsg = '';
    if (status === 'Deslocamento') {
      if (!origem && !destino) { alert('Preencha pelo menos um dos campos.'); return; }
      extraMsg = `Origem: ${origem}\nDestino: ${destino}`;
    } else if (status === 'Seguindo para outro atendimento') {
      if (!origem && !destino) { alert('Preencha pelo menos um dos campos.'); return; }
      extraMsg = `Último Atendimento: ${origem}\nPróximo Atendimento: ${destino}`;
    } else if (status === 'Abastecimento') {
      if (!tipoAbastecimento) { alert('Selecione o tipo de abastecimento.'); return; }
      extraMsg = `Tipo de Abastecimento: ${tipoAbastecimento}`;
    }
    if (!status && !mensagem) { alert('Selecione um status ou escreva uma mensagem.'); return; }
    const agora = new Date();
    const timestamp = agora.toLocaleString('pt-BR');
    const newItem = {
      template: status || 'Status geral',
      mensagem: extraMsg || mensagem,
      timestamp,
      id: Date.now(),
    };
    setTimeline([newItem, ...timeline]);
    setMensagem('');
    setStatus('');
    closeModal();
  };

  // Delete an item from the timeline
  const deleteItem = (id: number) => {
    setTimeline(prev => prev.filter(t => t.id !== id));
  };

  // Modal trigger on status change
  const handleStatusChange = (value: string) => {
    setStatus(value);
    if (['Deslocamento', 'Seguindo para outro atendimento', 'Abastecimento'].includes(value)) {
      openModal(value);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#101926' }}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Rastreamento de Campo</Text>

      {/* Card: Operador/Auxiliar/Unidade/Placa */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <FontAwesome name="user" size={18} color="#3B82F6" />
          <Text style={styles.infoLabel}>Operador:</Text>
          <Text style={styles.infoValue}>{userData.operator || '-'}</Text>
          <FontAwesome name="question-circle" size={18} color="#3B82F6" style={{ marginLeft: 16 }} />
          <Text style={styles.infoLabel}>Auxiliar:</Text>
          <Text style={styles.infoValue}>{userData.auxiliary || '-'}</Text>
        </View>
        <View style={styles.infoRow}>
          <FontAwesome name="building" size={18} color="#3B82F6" />
          <Text style={styles.infoLabel}>Unidade:</Text>
          <Text style={styles.infoValue}>{userData.unidade || '-'}</Text>
          <FontAwesome name="id-badge" size={18} color="#3B82F6" style={{ marginLeft: 16 }} />
          <Text style={styles.infoLabel}>Placa:</Text>
          <Text style={styles.infoValue}>{userData.placa || '-'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => router.replace('/login')}>
          <FontAwesome name="sign-out" size={22} color="#E53935" />
        </TouchableOpacity>
      </View>

      {/* Card: Equipe de Campo */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <FontAwesome name="map-marker" size={20} color="#3B82F6" />
          <Text style={styles.cardHeader}>Equipe de Campo</Text>
        </View>
        <Text style={styles.statusLabel}>Selecione um status...</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={status}
            onValueChange={handleStatusChange}
            style={styles.picker}
            dropdownIconColor="#3B82F6"
            itemStyle={{ color: '#fff' }}
          >
            {statusOptions.map((opt, idx) => (
              <Picker.Item
                key={idx}
                label={opt ? opt : 'Selecione um status...'}
                value={opt}
                color={opt ? (Platform.OS === 'android' ? '#000' : '#fff') : '#A3A3A3'}
              />
            ))}
          </Picker>
        </View>
        <TextInput
          style={styles.statusInput}
          value={mensagem}
          onChangeText={setMensagem}
          maxLength={80}
          placeholder="Detalhes (ex: PIR-XXX, poço Y)"
          placeholderTextColor="#A3A3A3"
          multiline
        />
        <Text style={styles.statusCount}>{mensagem.length}/80</Text>
        <TouchableOpacity style={styles.statusButton} onPress={sendStatus}>
          <FontAwesome name="send" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.statusButtonText}>Enviar Status</Text>
        </TouchableOpacity>
      </View>

      {/* Card: Base - Monitoramento em Tempo Real */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <FontAwesome name="comments" size={20} color="#3B82F6" />
          <Text style={styles.cardHeader}>Base - Monitoramento em Tempo Real</Text>
        </View>
        {timeline.length === 0 && (
          <Text style={{ color: '#A3A3A3', textAlign: 'center', marginTop: 8 }}>Nenhum status enviado ainda.</Text>
        )}
        {timeline.map(item => (
          <View key={item.id} style={styles.monitorRow}>
            <View style={styles.monitorLine} />
            <View style={styles.monitorContent}>
              <Text style={styles.monitorTitle}>{item.template}</Text>
              {!!item.mensagem && <Text style={styles.monitorDesc}>{item.mensagem}</Text>}
              <View style={styles.monitorFooter}>
                <Text style={styles.monitorDate}>{item.timestamp}</Text>
                <View style={styles.monitorActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      const header = `Operador: ${userData.operator || '-'} | Auxiliar: ${userData.auxiliary || '-'}\nUnidade: ${userData.unidade || '-'} | Placa: ${userData.placa || '-'}`;
                      const text = `${header}\n\n${item.template}\n${item.mensagem || ''}\n${item.timestamp}`;
                      const encoded = encodeURIComponent(text);
                      const url = `whatsapp://send?text=${encoded}`;
                      Linking.canOpenURL(url).then(supported => {
                        if (supported) {
                          Linking.openURL(url);
                        } else {
                          // fallback to web
                          Linking.openURL(`https://wa.me/?text=${encoded}`);
                        }
                      });
                    }}
                  >
                    <FontAwesome name="whatsapp" size={18} color="#25D366" />
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionButton, { marginLeft: 8 }]} onPress={() => deleteItem(item.id)}>
                    <FontAwesome name="trash" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Modal para campos extras */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable style={styles.closeBtn} onPress={closeModal}>
              <FontAwesome name="close" size={24} color="#fff" />
            </Pressable>
            <Text style={styles.modalTitle}>
              {modalType === 'Deslocamento' && 'Informar Origem e Destino'}
              {modalType === 'Seguindo para outro atendimento' && 'Informar Último e Próximo Atendimento'}
              {modalType === 'Abastecimento' && 'Escolher Tipo de Abastecimento'}
            </Text>
            {(modalType === 'Deslocamento' || modalType === 'Seguindo para outro atendimento') && (
              <>
                <TextInput
                  style={styles.modalInput}
                  placeholder={modalType === 'Deslocamento' ? 'Origem' : 'Último Atendimento'}
                  placeholderTextColor="#A3A3A3"
                  value={origem}
                  onChangeText={setOrigem}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder={modalType === 'Deslocamento' ? 'Destino' : 'Próximo Atendimento'}
                  placeholderTextColor="#A3A3A3"
                  value={destino}
                  onChangeText={setDestino}
                />
              </>
            )}
            {modalType === 'Abastecimento' && (
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={tipoAbastecimento}
                  onValueChange={setTipoAbastecimento}
                  style={styles.picker}
                  dropdownIconColor="#3B82F6"
                >
                  <Picker.Item label="Selecione o tipo..." value="" color="#A3A3A3" />
                  <Picker.Item label="Água" value="Água" color={Platform.OS === 'android' ? '#000' : '#fff'} />
                  <Picker.Item label="Combustível" value="Combustível" color={Platform.OS === 'android' ? '#000' : '#fff'} />
                </Picker>
              </View>
            )}
            <TouchableOpacity style={styles.statusButton} onPress={sendStatus}>
              <Text style={styles.statusButtonText}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Rastreamento de Campo • Versão 1.0.0</Text>
        <Text style={styles.footerSub}>Desenvolvido por Ivonildo Lima • © {new Date().getFullYear()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    alignItems: 'stretch',
    paddingBottom: 160,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 18,
    marginTop: 28,
  },
  infoCard: {
    backgroundColor: '#172133',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoLabel: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 6,
    marginRight: 2,
    fontSize: 15,
  },
  infoValue: {
    color: '#3B82F6',
    fontWeight: 'bold',
    marginRight: 12,
    fontSize: 15,
  },
  logoutBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    padding: 4,
  },
  card: {
    backgroundColor: '#172133',
    borderRadius: 12,
    padding: 16,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeader: {
    color: '#3B82F6',
    fontWeight: 'bold',
    fontSize: 17,
    marginLeft: 8,
  },
  statusLabel: {
    color: '#A3A3A3',
    fontSize: 15,
    marginBottom: 6,
  },
  pickerWrapper: {
    backgroundColor: '#172133',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#232B3B',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 56,
    justifyContent: 'center',
  },
  picker: {
    color: '#fff',
    width: '100%',
    height: Platform.OS === 'ios' ? 120 : 56,
    backgroundColor: 'transparent',
    fontSize: 16,
  },
  statusInput: {
    backgroundColor: '#101926',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#232B3B',
    padding: 10,
    fontSize: 16,
    color: '#fff',
    marginBottom: 2,
    minHeight: 44,
    textAlignVertical: 'top',
  },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: '#172133',
      borderRadius: 12,
      padding: 24,
      width: '85%',
      alignItems: 'stretch',
      position: 'relative',
    },
    closeBtn: {
      position: 'absolute',
      right: 12,
      top: 12,
      zIndex: 2,
    },
    modalTitle: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 18,
      marginBottom: 18,
      textAlign: 'center',
    },
    modalInput: {
      backgroundColor: '#101926',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#232B3B',
      padding: 10,
      fontSize: 16,
      color: '#fff',
      marginBottom: 12,
    },
    monitorActions: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 12,
    },
    actionButton: {
      padding: 6,
      borderRadius: 6,
      backgroundColor: 'transparent',
    },
  statusCount: {
    color: '#A3A3A3',
    fontSize: 12,
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 12,
    justifyContent: 'center',
    marginTop: 4,
  },
  statusButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  monitorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  monitorLine: {
    width: 4,
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
    marginRight: 10,
    marginTop: 4,
  },
  monitorContent: {
    flex: 1,
    backgroundColor: '#101926',
    borderRadius: 8,
    padding: 10,
  },
  monitorTitle: {
    color: '#3B82F6',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 2,
  },
  monitorDesc: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 4,
  },
  monitorFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  monitorDate: {
    color: '#A3A3A3',
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 32,
    backgroundColor: '#0F1720',
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#232B3B',
  },
  footerText: {
    color: '#A3A3A3',
    fontSize: 12,
    fontWeight: '600',
  },
  footerSub: {
    color: '#6B7280',
    fontSize: 11,
    marginTop: 2,
  },
});
