import React, { useCallback, useState, useEffect } from "react";
import {
  Text,
  View,
  StyleSheet,
  useColorScheme,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Animated
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useSearch, SearchResult, FilterType } from "../../hooks/useSearch";
import { useCategories } from "../../hooks/useCategories";
import ContentCard from "../../components/contentCard";
import { useFavorites } from "../../hooks/useFavorites";
import { useAuth } from "../../context/AuthContext";
import { useLocalSearchParams, router } from "expo-router";
import { useSettings } from '@/context/SettingsContext';

export default function Search() {
  const colorScheme = useColorScheme();
  const { theme: settingsTheme } = useSettings();

  const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
  const params = useLocalSearchParams<{ initialFilter?: string; initialCategories?: string }>();

  // Hooks
  const {
    query, setQuery,
    filterType, setFilterType,
    selectedCategories, setSelectedCategories,
    results,
    loading,
    hasMore,
    loadMore,
    refresh
  } = useSearch();

  useEffect(() => {
    if (params.initialFilter) {
      setFilterType(params.initialFilter as any);
    }
    if (params.initialCategories) {
      try {
        const parsed = JSON.parse(params.initialCategories);
        setSelectedCategories(parsed);
      } catch (e) {
        console.error("Failed to parse initialCategories", e);
      }
    }
  }, [params.initialFilter, params.initialCategories]);

  const { categories, loading: categoriesLoading } = useCategories();
  const { toggleFavorite, isFavorited } = useFavorites();
  const { isLoggedIn } = useAuth();

  // Animation state
  const [expanded, setExpanded] = useState(false);
  const animation = React.useRef(new Animated.Value(0)).current;

  // Handlers
  const handleToggleFilters = () => {
    const toValue = expanded ? 0 : 1;

    Animated.timing(animation, {
      toValue,
      duration: 300,
      useNativeDriver: false
    }).start();

    setExpanded(!expanded);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  const renderItem = useCallback(({ item }: { item: SearchResult }) => {
    const isEvent = item.type === 'event';
    const data: any = item.data;

    return (
      <ContentCard
        type={isEvent ? 'event' : 'info'}
        imageUrl={data.image_url || 'https://picsum.photos/seed/placeholder/800/600'}
        title={data.title}
        content={data.content}
        startDate={isEvent ? data.event_start : data.published_at}
        endDate={isEvent ? data.event_end : null}
        cancelled={isEvent ? (data.is_cancelled || false) : false}
        onPressFavorite={() => toggleFavorite(data.id, isEvent ? 'event' : 'info')}
        isFavorited={isFavorited(data.id)}
        disabled={!isLoggedIn}
        onPress={() => router.push(`/content/${isEvent ? 'event' : 'info'}/${data.id}`)}
      />
    );
  }, [toggleFavorite, isFavorited, isLoggedIn]);

  const renderFooter = () => {
    if (!loading || results.length === 0) return null;
    return (
      <View style={{ paddingVertical: 20 }}>
        <ActivityIndicator size="small" color={Colors[theme].text} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading && results.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors[theme].text} />
        </View>
      );
    }
    if (!loading && results.length === 0 && query.length > 0) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="search-outline" size={48} color={Colors[theme].placeholder} />
          <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
            Keine Ergebnisse gefunden für "{query}"
          </Text>
        </View>
      );
    }
    if (!loading && results.length === 0 && query.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="search" size={48} color={Colors[theme].placeholder} />
          <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
            Suche nach Events und News...
          </Text>
        </View>
      );
    }
    return null;
  };

  const filterTypes: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Alle' },
    { key: 'news', label: 'News' },
    { key: 'event', label: 'Events' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: Colors[theme].text }]}>Suche</Text>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: Colors[theme].badge }]}>
            <Ionicons name="search" size={20} color={Colors[theme].placeholder} />
            <TextInput
              style={[styles.input, { color: Colors[theme].text }]}
              placeholder="Suchen..."
              placeholderTextColor={Colors[theme].placeholder}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={Colors[theme].placeholder} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: Colors[theme].badge }]}
            onPress={handleToggleFilters}
          >
            <Ionicons
              name={expanded ? "close" : "options"}
              size={24}
              color={Colors[theme].text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Chips */}
      <Animated.View
        style={[
          styles.filtersContainer,
          {
            maxHeight: animation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 150]
            }),
            opacity: animation,
            overflow: 'hidden'
          }
        ]}
      >
        {/* Type Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {filterTypes.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.chip,
                {
                  backgroundColor: filterType === f.key ? Colors[theme].tint : Colors[theme].card,
                  borderColor: filterType === f.key ? Colors[theme].tint : Colors[theme].separator
                }
              ]}
              onPress={() => setFilterType(f.key)}
            >
              <Text style={[
                styles.chipText,
                { color: filterType === f.key ? '#FFF' : Colors[theme].text }
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Category Filters */}
        {!categoriesLoading && categories.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {categories.map(cat => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? Colors[theme].secondary : Colors[theme].card,
                      borderColor: isSelected ? Colors[theme].secondary : Colors[theme].separator
                    }
                  ]}
                  onPress={() => handleCategoryToggle(cat.id)}
                >
                  <Text style={[
                    styles.chipText,
                    { color: isSelected ? '#FFF' : Colors[theme].text }
                  ]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </Animated.View>

      {/* Results List */}
      <FlatList
        data={results}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        keyboardDismissMode="on-drag"
        refreshing={loading && results.length > 0}
        onRefresh={refresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    marginBottom: 70,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    marginVertical: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 8,
    gap: 8,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  filtersContainer: {
    paddingBottom: 0,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    marginRight: 4,
  },
  chipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  }
});
