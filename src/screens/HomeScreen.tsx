import * as React from "react";
import { useEffect, useState, useCallback } from "react";
import {
  View,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  RefreshControl,
} from "react-native";
import { getTopHeadlines, searchNews, Article } from "../api/newsApi";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useTheme } from "../context/ThemeContext";
import NewsCard from "../components/NewsCard";
import { RouteProp, useRoute } from "@react-navigation/native";

type HomeNavProp = StackNavigationProp<RootStackParamList, "HomeDrawer">;
type HomeRouteProp = RouteProp<RootStackParamList, "HomeDrawer">;

export default function HomeScreen({ navigation }: { navigation: HomeNavProp }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { colors, fontSize } = useTheme();

  const route = useRoute<HomeRouteProp>();

  // Leer la categoría de los params; si no hay, usar "general"
  const selectedCategory = route.params?.category || "general";

  const loadNews = async (category: string = "general") => {
    setLoading(true);
    try {
      const news = await getTopHeadlines(category);
      setArticles(news);
      setFilteredArticles(news);
    } catch (error) {
      console.error("Error cargando noticias:", error);
      setArticles([]);
      setFilteredArticles([]);
    }
    setLoading(false);
  };

  // Cargar noticias al montar la pantalla o cuando cambia la categoría
  useEffect(() => {
    loadNews(selectedCategory);
  }, [selectedCategory]);

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    if (text.trim() === "") {
      setFilteredArticles(articles);
      return;
    }
    const apiResults = await searchNews(text);
    setFilteredArticles(apiResults);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNews(selectedCategory);
    setRefreshing(false);
  }, [selectedCategory]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TextInput
        style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text, fontSize }]}
        placeholder="Buscar noticias..."
        placeholderTextColor={colors.text + "99"}
        value={searchQuery}
        onChangeText={handleSearch}
      />

      <FlatList
        data={filteredArticles}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <NewsCard article={item} onPress={() => navigation.navigate("NewsDetail", { article: item })} />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  searchInput: { borderRadius: 8, padding: 10, marginBottom: 15 },
});
