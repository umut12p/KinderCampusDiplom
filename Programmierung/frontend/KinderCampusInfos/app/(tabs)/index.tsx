import { Text, View, StyleSheet, useColorScheme, ScrollView, TouchableOpacity, RefreshControl, FlatList, Dimensions, ActivityIndicator, SectionList } from "react-native";
import { Colors } from "../../constants/Colors";
import ContentCard from "../../components/contentCard";
import FoodCard from "../../components/foodCard";
import { useSearch, SearchResult, FilterType } from "../../hooks/useSearch";
import { useEffect, useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useContent } from "../../hooks/useContent";
import { useFavorites } from "../../hooks/useFavorites";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useMeals } from "../../hooks/useMeals";
import { Button } from "@react-navigation/elements";
import { router } from "expo-router";

import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useSettings } from "@/context/SettingsContext";

export default function Index() {
  const colorScheme = useColorScheme();
  const { theme: settingsTheme } = useSettings();

  const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
  const [mode, setMode] = useState<'for-you' | 'events' | 'info'>('for-you');
  const { isLoggedIn } = useAuth();

  const {
    upcomingEvents,
    pastEvents,
    news,
    personalizedEvents,
    personalizedNews,
    loading,
    refresh,
    loadMoreUpcoming,
    loadMorePast,
    loadMoreNews,
    loadingUpcoming,
    loadingPast,
    loadingNews,
    hasMoreUpcoming,
    hasMorePast,
    hasMoreNews,
    fetchPersonalizedContent
  } = useContent();
  const { toggleFavorite, isFavorited } = useFavorites();
  const { userProfile, refetch: refetchUserProfile } = useUserProfile();
  const { meals, refetch: refetchMeals } = useMeals();

  const [initialMealIndex, setInitialMealIndex] = useState<number>(0);
  const flatListRef = useRef<FlatList>(null);

  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) {
        refetchUserProfile();
      }
    }, [isLoggedIn])
  );

  useEffect(() => {
    if (meals.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let activeIndex = 0;
      for (let i = 0; i < meals.length; i++) {
        const mealDate = new Date(meals[i].week_start_date);
        if (mealDate <= today) {
          activeIndex = i;
        } else {
          break;
        }
      }
      setInitialMealIndex(activeIndex);
    }
  }, [meals]);

  useEffect(() => {
    if (upcomingEvents.length === 0 && pastEvents.length === 0 && news.length === 0) {
      refresh();
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn && userProfile?.interests?.category_ids) {
      fetchPersonalizedContent(userProfile.interests.category_ids);
    }
  }, [isLoggedIn, userProfile?.interests?.category_ids, fetchPersonalizedContent]);

  const onRefresh = async () => {
    if (mode === 'for-you') {
      refetchUserProfile();
      refetchMeals();
      if (isLoggedIn && userProfile?.interests?.category_ids) {
        await fetchPersonalizedContent(userProfile.interests.category_ids);
      }
    }
    await refresh();
  };

  const renderContentCard = ({ item, isEvent }: { item: any; isEvent: boolean }) => (
    <ContentCard
      type={isEvent ? 'event' : 'info'}
      imageUrl={item.image_url || ''}
      title={item.title}
      content={item.content}
      startDate={isEvent ? item.event_start : item.published_at}
      endDate={isEvent ? item.event_end : undefined}
      cancelled={isEvent ? (item.is_cancelled || false) : false}
      onPressFavorite={() => toggleFavorite(item.id, isEvent ? 'event' : 'info')}
      isFavorited={isFavorited(item.id)}
      disabled={!isLoggedIn}
      onPress={() => router.push(`/content/${isEvent ? 'event' : 'info'}/${item.id}`)}
    />
  );

  // --- Render Functions ---
  const renderForYou = () => (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      style={styles.scrollView}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      }
    >
      {!isLoggedIn && (
        <View style={styles.centerMessage}>
          <Text style={[styles.messageText, { color: Colors[theme].text }]}>
            Log in to benefit from this screen!
          </Text>
        </View>
      )}

      {isLoggedIn && userProfile && (
        (!userProfile.interests?.category_ids?.length && !userProfile.interests?.show_meal_plan) ? (
          <View style={[styles.hintContainer, { borderColor: Colors[theme].gridItemBorder }]}>
            <Text style={[styles.hintTitle, { color: Colors[theme].text }]}>
              Personalisiere deinen Feed!
            </Text>
            <Text style={[styles.hintText, { color: Colors[theme].text }]}>
              Wähle deine Interessen, um hier relevante News und Events zu sehen.
            </Text>
            <Button
              style={{ backgroundColor: Colors[theme].secondary, borderRadius: 8 }}
              onPress={() => router.push('/interests')}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                Jetzt einrichten
              </Text>
            </Button>
          </View>
        ) : (
          <>
            {userProfile.interests?.show_meal_plan && meals.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                    Speisepläne
                  </Text>
                </View>
                <FlatList
                  ref={flatListRef}
                  data={meals}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <FoodCard
                      weekStartDate={item.week_start_date}
                      fileUrl={item.file_url}
                    />
                  )}
                  getItemLayout={(data, index) => (
                    { length: 320, offset: 320 * index, index }
                  )}
                  initialScrollIndex={initialMealIndex > -1 ? initialMealIndex : 0}
                  snapToInterval={320}
                  decelerationRate="fast"
                  contentContainerStyle={{ paddingHorizontal: 8 }}
                  onScrollToIndexFailed={(info) => {
                  }}
                />
                <View style={[styles.divider, { backgroundColor: Colors[theme].separator }]} />
              </View>
            )}

            {/* Personalized Events */}

            {personalizedEvents.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                    Events für dich
                  </Text>
                </View>
                {personalizedEvents.map((event) => (
                  <ContentCard
                    key={event.id}
                    type="event"
                    imageUrl={event.image_url || ''}
                    title={event.title}
                    content={event.content}
                    startDate={event.event_start}
                    endDate={event.event_end}
                    cancelled={event.is_cancelled || false}
                    onPressFavorite={() => toggleFavorite(event.id, 'event')}
                    isFavorited={isFavorited(event.id)}
                    disabled={!isLoggedIn}
                    onPress={() => router.push(`/content/event/${event.id}`)}
                  />
                ))}
                <TouchableOpacity
                  style={[styles.seeAllButton, { backgroundColor: Colors[theme].badge }]}
                  onPress={() => router.push({
                    pathname: '/(tabs)/search',
                    params: {
                      initialFilter: 'event',
                      initialCategories: JSON.stringify(userProfile.interests.category_ids)
                    }
                  })}
                >
                  <Text style={[styles.seeAllText, { color: Colors[theme].tint }]}>
                    Alle personalisierten Events
                  </Text>
                </TouchableOpacity>
                <View style={[styles.divider, { backgroundColor: Colors[theme].separator }]} />
              </View>
            )}

            {/* Personalized News */}
            {personalizedNews.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                    Infos für dich
                  </Text>
                </View>
                {personalizedNews.map((item) => (
                  <ContentCard
                    key={item.id}
                    type="info"
                    imageUrl={item.image_url || ''}
                    title={item.title}
                    content={item.content}
                    startDate={item.published_at || undefined}
                    cancelled={false}
                    onPressFavorite={() => toggleFavorite(item.id, 'info')}
                    isFavorited={isFavorited(item.id)}
                    disabled={!isLoggedIn}
                    onPress={() => router.push(`/content/info/${item.id}`)}
                  />
                ))}
                <TouchableOpacity
                  style={[styles.seeAllButton, { backgroundColor: Colors[theme].badge }]}
                  onPress={() => router.push({
                    pathname: '/(tabs)/search',
                    params: {
                      initialFilter: 'news',
                      initialCategories: JSON.stringify(userProfile.interests.category_ids)
                    }
                  })}
                >
                  <Text style={[styles.seeAllText, { color: Colors[theme].tint }]}>
                    Alle personalisierten Infos
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )
      )}
    </ScrollView>
  );

  const renderInfo = () => (
    <FlatList
      data={news}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={{ paddingHorizontal: 16 }}>
          {renderContentCard({ item, isEvent: false })}
        </View>
      )}
      contentContainerStyle={{ paddingBottom: 20 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
      onEndReached={loadMoreNews}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        loadingNews ?
          <View style={{ padding: 20 }}><ActivityIndicator size="small" color={Colors[theme].text} /></View>
          : null
      }
      ListEmptyComponent={
        !loading && news.length === 0 ?
          <Text style={[styles.emptyText, { color: Colors[theme].placeholder, marginTop: 20 }]}>Keine News vorhanden.</Text>
          : null
      }
    />
  );

  const renderEvents = () => {
    const sections = [
      { title: 'Anstehende Events', data: upcomingEvents, type: 'upcoming' },
      { title: 'Vergangene Events', data: pastEvents, type: 'past' }
    ];

    return (
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16 }}>
            {renderContentCard({ item, isEvent: true })}
          </View>
        )}
        renderSectionHeader={({ section: { title } }) => (
          <View style={[styles.sectionHeader, { paddingHorizontal: 16, backgroundColor: Colors[theme].background }]}>
            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>{title}</Text>
          </View>
        )}
        renderSectionFooter={({ section }) => {
          if (section.type === 'upcoming') {
            return (
              <View>
                {loadingUpcoming && (
                  <ActivityIndicator size="small" color={Colors[theme].text} style={{ padding: 10 }} />
                )}
                {!loadingUpcoming && hasMoreUpcoming && (
                  <View
                    style={{ height: 1, backgroundColor: 'transparent' }}
                  >
                    <Sentinel onVisible={loadMoreUpcoming} />
                  </View>
                )}
                {upcomingEvents.length === 0 && !loading && (
                  <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>Keine anstehenden Events.</Text>
                )}
                <View style={[styles.divider, { backgroundColor: Colors[theme].separator, marginHorizontal: 16, width: 'auto' }]} />
              </View>
            );
          }
          return null;
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
        onEndReached={() => {
          loadMorePast();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingPast ?
            <View style={{ padding: 20 }}><ActivityIndicator size="small" color={Colors[theme].text} /></View>
            :
            (pastEvents.length === 0 && !loading ? <Text style={[styles.emptyText, { color: Colors[theme].placeholder, marginTop: 10 }]}>Keine vergangenen Events.</Text> : null)
        }
        stickySectionHeadersEnabled={false}
      />
    );
  };

  const filters = [
    { key: 'for-you', label: 'Für dich' },
    { key: 'events', label: 'Events' },
    { key: 'info', label: 'Infos' },
  ] as const;

  return (
    <View
      style={[styles.container, { backgroundColor: Colors[theme].background }]}
    >
      <View style={styles.modeContainer}>
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.selector,
              mode === filter.key && { borderBottomColor: Colors[theme].event }
            ]}
            onPress={() => setMode(filter.key)}
          >
            <Text
              style={[
                styles.selectorText,
                { color: Colors[theme].text },
                mode === filter.key && { color: Colors[theme].event }
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'for-you' && renderForYou()}
      {mode === 'info' && renderInfo()}
      {mode === 'events' && renderEvents()}

    </View>
  );
}

const Sentinel = ({ onVisible }: { onVisible: () => void }) => {
  useEffect(() => {
    onVisible();
  }, []);
  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 70,
    marginBottom: 70,
  },
  modeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginBottom: 16,
  },
  selector: {
    padding: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    alignItems: 'center',
    gap: 4,
  },
  scrollView: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 0,
  },
  button: {
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  selectorText: {
    fontSize: 16,
    fontWeight: "bold",
    paddingHorizontal: 0,
  },
  centerMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  messageText: {
    fontSize: 16,
    textAlign: 'center',
  },
  sectionHeader: {
    width: '100%',
    marginBottom: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: 10,
    opacity: 0.5,
  },
  emptyText: {
    fontStyle: 'italic',
    marginBottom: 15,
    textAlign: 'center',
  },
  hintContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
  },
  hintTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  hintText: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  sectionContainer: {
    marginBottom: 20,
    width: '100%',
  },
  seeAllButton: {
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  seeAllText: {
    fontWeight: 'bold',
    fontSize: 16,
  }
});
