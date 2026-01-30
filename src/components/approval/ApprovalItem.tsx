import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import { Button } from '../common/Button';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';

interface ApprovalRequest {
  id: string;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
}

interface Props {
  item: ApprovalRequest;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const ApprovalItem: React.FC<Props> = ({ item, onApprove, onReject }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
            <Text style={{color: 'white', fontWeight: 'bold'}}>{item.employeeName.charAt(0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="titleSmall" style={{ fontWeight: 'bold' }}>{item.employeeName}</Text>
          <Text variant="bodySmall" color={theme.colors.secondary}>{item.type}</Text>
        </View>
        <Text variant="labelSmall" color={theme.colors.primary}>
          {dayjs(item.startDate).format('D MMM')} - {dayjs(item.endDate).format('D MMM')}
        </Text>
      </View>
      
      <Text variant="bodyMedium" style={styles.reason}>"{item.reason}"</Text>
      
      <View style={styles.actions}>
        <Button 
            mode="outlined" 
            onPress={() => onReject(item.id)} 
            style={[styles.button, { borderColor: theme.colors.error }] as any}
            textColor={theme.colors.error}
            compact
        >
          Reject
        </Button>
        <View style={{ width: 12 }} />
        <Button 
            mode="contained" 
            onPress={() => onApprove(item.id)} 
            style={[styles.button, { backgroundColor: theme.colors.primary }] as any}
            compact
        >
          Approve
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reason: {
    fontStyle: 'italic',
    color: theme.colors.secondary,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    flex: 1,
  },
});
