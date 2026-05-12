import React, { useState, useEffect, createContext, useContext } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, SafeAreaView, TouchableOpacity, Linking, TextInput, ScrollView, Switch, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const AppContext = createContext();

const MyButton = ({ title, onPress }) => {
  return (
    <TouchableOpacity style={styles.customBtn} onPress={onPress}>
      <Text style={styles.btnText}>{title}</Text>
    </TouchableOpacity>
  );
};

const SchoolCard = ({ item, navigation }) => {
  const { savedSchools, toggleFavorite, isDarkMode } = useContext(AppContext);
  const isSaved = savedSchools.some(s => s['中文名稱'] === item['中文名稱']);

  return (
    <View style={[styles.card, isDarkMode && darkStyles.card]}>
      <Text style={[styles.title, isDarkMode && darkStyles.title]}>{item['中文名稱']}</Text>
      <Text style={[styles.subtitle, isDarkMode && darkStyles.subtitle]}>{item['ENGLISH NAME']}</Text>
      <Text style={[styles.info, isDarkMode && darkStyles.info]}>📍 District：{item['DISTRICT']}</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.favBtn} onPress={() => toggleFavorite(item)}>
          <Text style={{ fontSize: 22 }}>{isSaved ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
        <MyButton title="More Detail" onPress={() => navigation.navigate('Details', { schoolData: item })} />
      </View>
    </View>
  );
};


function HomeScreen({ navigation }) {
  const { isDarkMode } = useContext(AppContext);
  const [allSchools, setAllSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');

  const districts = ['All', ...new Set(allSchools.map(s => s['DISTRICT']).filter(Boolean))];
  const levels = ['All', ...new Set(allSchools.map(s => s['SCHOOL LEVEL']).filter(Boolean))];

  useEffect(() => {
    fetch('https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json')
      .then(response => response.json())
      .then(data => {
        setAllSchools(data);
        setFilteredSchools(data);
        setLoading(false);
      })
      .catch(error => {
        console.error("this is error msg:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = allSchools;
    if (searchQuery) {
      result = result.filter(school =>
        school['ENGLISH NAME']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        school['中文名稱']?.includes(searchQuery)
      );
    }
    if (selectedDistrict !== 'All') {
      result = result.filter(school => school['DISTRICT'] === selectedDistrict);
    }
    if (selectedLevel !== 'All') {
      result = result.filter(school => school['SCHOOL LEVEL'] === selectedLevel);
    }
    setFilteredSchools(result);
  }, [searchQuery, selectedDistrict, selectedLevel, allSchools]);

  return (
    <SafeAreaView style={[styles.container, isDarkMode && darkStyles.container]}>
      <Text style={[styles.header, isDarkMode && darkStyles.textLight]}>🏫 HongKong school list</Text>
      <View style={styles.filterSection}>
        <TextInput
          style={[styles.searchInput, isDarkMode && darkStyles.searchInput]}
          placeholder="🔍 Search school name..."
          placeholderTextColor={isDarkMode ? "#AAA" : "#888"}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {districts.map(d => (
            <TouchableOpacity
              key={`dist-${d}`}
              style={[styles.filterChip, isDarkMode && darkStyles.filterChip, selectedDistrict === d && styles.filterChipActive]}
              onPress={() => setSelectedDistrict(d)}
            >
              <Text style={[styles.filterText, isDarkMode && darkStyles.filterText, selectedDistrict === d && styles.filterTextActive]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {levels.map(l => (
            <TouchableOpacity
              key={`level-${l}`}
              style={[styles.filterChip, isDarkMode && darkStyles.filterChip, selectedLevel === l && styles.filterChipActive]}
              onPress={() => setSelectedLevel(l)}
            >
              <Text style={[styles.filterText, isDarkMode && darkStyles.filterText, selectedLevel === l && styles.filterTextActive]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="tomato" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filteredSchools}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => <SchoolCard item={item} navigation={navigation} />}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={[{ textAlign: 'center', marginTop: 20 }, isDarkMode && darkStyles.textLight]}>找不到符合的學校</Text>}
        />
      )}
    </SafeAreaView>
  );
}

function DetailsScreen({ route }) {
  const { isDarkMode } = useContext(AppContext);
  const { schoolData } = route.params || {};

  if (!schoolData) {
    return (
      <View style={[styles.center, isDarkMode && darkStyles.container]}>
        <Text style={{ fontSize: 18, color: isDarkMode ? '#FFF' : '#333' }}>請先喺主頁選擇一間學校</Text>
      </View>
    );
  }

  const openWebsite = async (url) => {
    if (!url) return;
    let formattedUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      formattedUrl = `https://${url}`;
    }
    try {
      await Linking.openURL(formattedUrl);
    } catch (error) {
      alert("Unable to access the website. Please check if the URL is correct：" + formattedUrl);
    }
  };

  return (
    <View style={[styles.detailContainer, isDarkMode && darkStyles.container]}>
      <Text style={[styles.title, isDarkMode && darkStyles.title]}>{schoolData['中文名稱']}</Text>
      <Text style={[styles.subtitle, isDarkMode && darkStyles.subtitle]}>{schoolData['ENGLISH NAME']}</Text>

      <View style={[styles.infoBox, isDarkMode && darkStyles.infoBox]}>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>📌 District：{schoolData['DISTRICT']}</Text>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>📍 Address：{schoolData['ENGLISH ADDRESS']}</Text>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>📞 Telephone：{schoolData['TELEPHONE']}</Text>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>📠 FaxNumber：{schoolData['FAX NUMBER'] || 'N.A.'}</Text>
        <View style={{ flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' }}>
          <Text style={[{ fontSize: 16 }, isDarkMode ? darkStyles.info : { color: '#34495E' }]}>🌐 Website：</Text>
          {schoolData['網頁'] ? (
            <TouchableOpacity onPress={() => openWebsite(schoolData['WEBSITE'])}>
              <Text style={{ fontSize: 16, color: '#4DA8DA', textDecorationLine: 'underline' }}>{schoolData['WEBSITE']}</Text>
            </TouchableOpacity>
          ) : (
            <Text style={[{ fontSize: 16 }, isDarkMode ? darkStyles.info : { color: '#34495E' }]}>N.A.</Text>
          )}
        </View>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>🏫 School Category：{schoolData['ENGLISH CATEGORY']}</Text>
        <Text style={[styles.info, isDarkMode && darkStyles.info]}>🙏 Religion：{schoolData['RELIGION'] || 'N.A.'}</Text>
      </View>
    </View>
  );
}

function SavedScreen({ navigation }) {
  const { savedSchools, isDarkMode } = useContext(AppContext);

  return (
    <SafeAreaView style={[styles.container, isDarkMode && darkStyles.container]}>
      <Text style={[styles.header, isDarkMode && darkStyles.textLight]}>⭐ My favorite school list</Text>
      <FlatList
        data={savedSchools}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => <SchoolCard item={item} navigation={navigation} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={[{ textAlign: 'center', marginTop: 20, fontSize: 16 }, isDarkMode && darkStyles.textLight]}>尚未加入任何收藏</Text>}
      />
    </SafeAreaView>
  );
}

function SettingsScreen() {
  const { setSavedSchools, savedSchools, isDarkMode, setIsDarkMode } = useContext(AppContext);
  const [pushEnabled, setPushEnabled] = useState(false);

  const handleClearFavorites = () => {
    Alert.alert(
      "Clear Favorites", "Are you sure you want to remove all saved schools?",
      [{ text: "Cancel", style: "cancel" }, { text: "Yes, Clear All", onPress: () => setSavedSchools([]), style: "destructive" }]
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && darkStyles.container]}>
      <Text style={[styles.header, isDarkMode && darkStyles.textLight]}>⚙️ Settings</Text>

      <ScrollView style={{ paddingHorizontal: 16 }}>
        <Text style={[styles.sectionTitle, isDarkMode && darkStyles.sectionTitle]}>Appearance</Text>
        <View style={[styles.settingsBox, isDarkMode && darkStyles.settingsBox]}>
          <View style={[styles.settingRow, isDarkMode && darkStyles.settingRow]}>
            <Text style={[styles.settingText, isDarkMode && darkStyles.textLight]}>🌙 Dark Mode (護眼模式)</Text>
            <Switch value={isDarkMode} onValueChange={setIsDarkMode} trackColor={{ false: "#767577", true: "tomato" }} />
          </View>
        </View>

        <Text style={[styles.sectionTitle, isDarkMode && darkStyles.sectionTitle]}>Preferences</Text>
        <View style={[styles.settingsBox, isDarkMode && darkStyles.settingsBox]}>
          <View style={[styles.settingRow, isDarkMode && darkStyles.settingRow]}>
            <Text style={[styles.settingText, isDarkMode && darkStyles.textLight]}>🔔 Push Notifications</Text>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ false: "#767577", true: "tomato" }} />
          </View>
        </View>

        <Text style={[styles.sectionTitle, isDarkMode && darkStyles.sectionTitle]}>Data Management</Text>
        <View style={[styles.settingsBox, isDarkMode && darkStyles.settingsBox]}>
          <TouchableOpacity style={[styles.settingRow, isDarkMode && darkStyles.settingRow]} onPress={handleClearFavorites}>
            <Text style={[styles.settingText, { color: '#FF5252' }]}>🗑️ Clear All Favorites ({savedSchools.length})</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, isDarkMode && darkStyles.sectionTitle]}>About App</Text>
        <View style={[styles.settingsBox, isDarkMode && darkStyles.settingsBox]}>
          <View style={[styles.settingRow, isDarkMode && darkStyles.settingRow]}>
            <Text style={[styles.settingText, isDarkMode && darkStyles.textLight]}>📱 App Version</Text>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>
          <TouchableOpacity style={styles.settingRow} onPress={() => Linking.openURL('https://data.gov.hk/')}>
            <Text style={[styles.settingText, isDarkMode && darkStyles.textLight]}>📊 Data Source</Text>
            <Text style={{ fontSize: 16, color: '#4DA8DA' }}>DATA.GOV.HK ↗</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  const { isDarkMode } = useContext(AppContext);
  return (
    <Stack.Navigator screenOptions={{
      headerStyle: { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' },
      headerTintColor: isDarkMode ? '#FFF' : '#333'
    }}>
      <Stack.Screen name="SchoolList" component={HomeScreen} options={{ title: 'School List' }} />
      <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'School Detail' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [savedSchools, setSavedSchools] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false); // 儲存是否開啟 Dark Mode

  const toggleFavorite = (school) => {
    const isSaved = savedSchools.some(s => s['中文名稱'] === school['中文名稱']);
    if (isSaved) {
      setSavedSchools(savedSchools.filter(s => s['中文名稱'] !== school['中文名稱']));
    } else {
      setSavedSchools([...savedSchools, school]);
    }
  };

  return (
    <AppContext.Provider value={{ savedSchools, setSavedSchools, toggleFavorite, isDarkMode, setIsDarkMode }}>
      <NavigationContainer>
        <Tab.Navigator screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: 'tomato',
          tabBarStyle: { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF', borderTopColor: isDarkMode ? '#333' : '#EEE' }
        }}>
          <Tab.Screen name="HomeTab" component={HomeStack} options={{ tabBarLabel: 'Main page', tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text> }} />
          <Tab.Screen name="SavedTab" component={SavedScreen} options={{ tabBarLabel: 'collect', tabBarIcon: () => <Text style={{ fontSize: 20 }}>⭐</Text> }} />
          <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ tabBarLabel: 'Setting', tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text> }} />
        </Tab.Navigator>
      </NavigationContainer>
    </AppContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#B2EBF2' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 15, color: '#333' },

  filterSection: { paddingHorizontal: 16, marginBottom: 10 },
  searchInput: { backgroundColor: '#FFF', padding: 10, borderRadius: 8, fontSize: 16, marginBottom: 10, borderWidth: 1, borderColor: '#DDD' },
  filterRow: { flexDirection: 'row', marginBottom: 10 },
  filterChip: { backgroundColor: '#E0E0E0', paddingVertical: 6, paddingHorizontal: 15, borderRadius: 20, marginRight: 8, height: 35, justifyContent: 'center' },
  filterChipActive: { backgroundColor: 'tomato' },
  filterText: { color: '#333', fontSize: 14 },
  filterTextActive: { color: '#FFF', fontWeight: 'bold' },

  card: { backgroundColor: '#FFF', padding: 15, marginVertical: 8, marginHorizontal: 16, borderRadius: 10, elevation: 3 },
  detailContainer: { flex: 1, padding: 20, backgroundColor: '#B2EBF2' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#2C3E50', marginBottom: 13 },
  info: { fontSize: 16, color: '#34495E', marginTop: 8 },
  infoBox: { backgroundColor: '#F8F9F9', padding: 15, borderRadius: 10, marginTop: 10, borderWidth: 1, borderColor: '#E0E0E0' },

  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 10 },
  favBtn: { marginRight: 15, padding: 5 },
  customBtn: { backgroundColor: '#007AFF', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, elevation: 2 },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },

  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#34495E', marginTop: 20, marginBottom: 8, paddingLeft: 5 },
  settingsBox: { backgroundColor: '#FFF', borderRadius: 10, overflow: 'hidden', elevation: 2 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  settingText: { fontSize: 16, color: '#2C3E50' },
  settingValue: { fontSize: 16, color: '#7F8C8D' }
});

const darkStyles = StyleSheet.create({
  container: { backgroundColor: '#121212' },
  card: { backgroundColor: '#1E1E1E' },
  title: { color: '#E0E0E0' },
  subtitle: { color: '#A0A0A0' },
  info: { color: '#CCCCCC' },
  textLight: { color: '#FFFFFF' },
  searchInput: { backgroundColor: '#2C2C2C', color: '#FFF', borderColor: '#444' },
  filterChip: { backgroundColor: '#333333' },
  filterText: { color: '#BBBBBB' },
  infoBox: { backgroundColor: '#2C2C2C', borderColor: '#444' },
  sectionTitle: { color: '#888888' },
  settingsBox: { backgroundColor: '#1E1E1E' },
  settingRow: { borderBottomColor: '#333333' }
});