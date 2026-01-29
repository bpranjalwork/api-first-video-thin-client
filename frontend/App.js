import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
  Image,
} from "react-native";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "./config";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const handleAuth = async () => {
    const endpoint = isSignup ? "/auth/signup" : "/auth/login";
    const payload = isSignup ? { name, email, password } : { email, password };

    try {
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);

      if (isSignup) {
        Alert.alert("Success", "Account created! Please sign in.");
        setIsSignup(false);
      } else if (response.data.token) {
        try {
          await SecureStore.setItemAsync("userToken", response.data.token);
        } catch (e) {}

        setUserData(response.data.user);
        setIsLoggedIn(true);
        fetchDashboard();
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || "Authentication failed";
      Alert.alert("Auth Error", errorMsg);
    }
  };

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/dashboard`);
      setVideos(response.data);
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    }
  };

  const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("userToken");
    } catch (e) {}
    setIsLoggedIn(false);
    setUserData(null);
    setVideos([]);
    setSelectedVideo(null);
  };

  if (selectedVideo) {
    return (
      <View style={styles.playerContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedVideo(null)}
        >
          <Text style={styles.buttonText}>← Back to Dashboard</Text>
        </TouchableOpacity>
        <iframe
          src={`${API_BASE_URL}/video/${selectedVideo.id}/stream`}
          style={{ width: "100%", height: "70%", border: "none" }}
          allowFullScreen
        />
        <View style={styles.playerInfo}>
          <Text style={styles.videoTitle}>{selectedVideo.title}</Text>
          <Text style={styles.videoDesc}>{selectedVideo.desc}</Text>
        </View>
      </View>
    );
  }

  if (isLoggedIn) {
    return (
      <View style={styles.dashboardContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
          <View style={styles.profileBadge}>
            <Text style={styles.profileName}>{userData?.name}</Text>
            <Text style={styles.profileEmail}>{userData?.email}</Text>
          </View>
        </View>

        <FlatList
          data={videos}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.videoTile}
              onPress={() => setSelectedVideo(item)}
            >
              <Image source={{ uri: item.thumb }} style={styles.thumbnail} />
              <Text style={styles.videoTitle}>{item.title}</Text>
              <Text style={styles.videoDesc}>{item.desc}</Text>
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isSignup ? "Create Account" : "Login"}</Text>
      {isSignup && (
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleAuth}>
        <Text style={styles.buttonText}>
          {isSignup ? "Sign Up" : "Sign In"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setIsSignup(!isSignup)}>
        <Text style={styles.toggleText}>
          {isSignup
            ? "Already have an account? Login"
            : "New user? Create an account"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  dashboardContainer: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: { marginBottom: 20 },
  profileBadge: {
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  profileName: { fontWeight: "bold", fontSize: 16 },
  profileEmail: { color: "#666", fontSize: 12 },
  playerContainer: { flex: 1, backgroundColor: "#000" },
  backButton: {
    marginTop: 50,
    padding: 20,
    backgroundColor: "#333",
    alignItems: "center",
  },
  playerInfo: { padding: 20, backgroundColor: "#fff", flex: 1 },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  input: {
    width: "100%",
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  button: {
    width: "100%",
    height: 50,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#FF3B30",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  toggleText: { marginTop: 20, color: "#007AFF", fontWeight: "600" },
  videoTile: {
    marginBottom: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 10,
  },
  thumbnail: { width: "100%", height: 180, borderRadius: 8 },
  videoTitle: { fontSize: 18, fontWeight: "bold", marginTop: 10 },
  videoDesc: { fontSize: 14, color: "#666" },
});
