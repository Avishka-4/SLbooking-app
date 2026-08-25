import React, { useState } from 'react';
import {
  View, TextInput, TouchableOpacity, StyleSheet, Text, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, FontSize, FontWeight, Shadow, Spacing } from '../lib/theme';
import { api } from '../lib/mobileApi';

interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (text: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  onPress?: () => void;
  autoFocus?: boolean;
  showSuggestions?: boolean;
}

export function SearchBar({
  value, onChangeText, onSubmit, placeholder = 'Search listings...',
  readOnly, onPress, autoFocus, showSuggestions,
}: SearchBarProps) {
  const [suggestions, setSuggestions] = useState<Array<{ id: string; title: string; category: string }>>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleChange = async (text: string) => {
    onChangeText?.(text);
    if (showSuggestions && text.length > 2) {
      try {
        const results = await api.listings.autocomplete(text);
        setSuggestions(results.slice(0, 5));
        setShowDropdown(true);
      } catch {
        setSuggestions([]);
      }
    } else {
      setShowDropdown(false);
    }
  };

  const handleSelect = (item: { id: string; title: string; category: string }) => {
    onChangeText?.(item.title);
    setShowDropdown(false);
    onSubmit?.(item.title);
  };

  if (readOnly) {
    return (
      <TouchableOpacity style={[styles.container, Shadow.sm]} onPress={onPress} activeOpacity={0.85}>
        <Ionicons name="search-outline" size={20} color={Colors.text.tertiary} />
        <Text style={styles.placeholder}>{placeholder}</Text>
        <View style={styles.filterBtn}>
          <Ionicons name="options-outline" size={18} color={Colors.primary} />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View>
      <View style={[styles.container, Shadow.sm]}>
        <Ionicons name="search-outline" size={20} color={Colors.text.tertiary} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={handleChange}
          onSubmitEditing={() => { onSubmit?.(value || ''); setShowDropdown(false); }}
          placeholder={placeholder}
          placeholderTextColor={Colors.text.tertiary}
          autoFocus={autoFocus}
          returnKeyType="search"
        />
        {value ? (
          <TouchableOpacity onPress={() => { onChangeText?.(''); setShowDropdown(false); }}>
            <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        ) : null}
      </View>
      {showDropdown && suggestions.length > 0 && (
        <View style={styles.dropdown}>
          {suggestions.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.suggestion}
              onPress={() => handleSelect(item)}
            >
              <Ionicons name="search-outline" size={14} color={Colors.text.tertiary} />
              <Text style={styles.suggestionText} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.suggestionCategory}>{item.category}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.base,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.text.primary,
    padding: 0,
  },
  placeholder: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.text.tertiary,
  },
  filterBtn: {
    backgroundColor: Colors.primaryLighter,
    borderRadius: Radius.sm,
    padding: 4,
  },
  dropdown: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
    ...Shadow.md,
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestionText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text.primary,
  },
  suggestionCategory: {
    fontSize: FontSize.xs,
    color: Colors.text.tertiary,
    textTransform: 'capitalize',
  },
});
