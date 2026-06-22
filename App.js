import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [posts, setPosts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const storedPosts = await AsyncStorage.getItem('posts');
      if (storedPosts) {
        setPosts(JSON.parse(storedPosts));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const savePosts = async (updatedPosts) => {
    try {
      await AsyncStorage.setItem('posts', JSON.stringify(updatedPosts));
      setPosts(updatedPosts);
    } catch (error) {
      console.log(error);
    }
  };

  const addOrUpdatePost = () => {
    if (message.trim() === '') {
      Alert.alert('Error', 'Message cannot be empty');
      return;
    }

    const currentDate = new Date().toLocaleString();

    if (editingId) {
      const updatedPosts = posts.map((post) =>
        post.id === editingId
          ? {
              ...post,
              name,
              message,
            }
          : post
      );

      savePosts(updatedPosts);
      setEditingId(null);
    } else {
      const newPost = {
        id: Date.now().toString(),
        name: name || 'Anonymous',
        message,
        date: currentDate,
      };

      const updatedPosts = [newPost, ...posts];
      savePosts(updatedPosts);
    }

    setName('');
    setMessage('');
  };

  const editPost = (post) => {
    setName(post.name);
    setMessage(post.message);
    setEditingId(post.id);
  };

  const deletePost = (id) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: () => {
            const updatedPosts = posts.filter(
              (post) => post.id !== id
            );
            savePosts(updatedPosts);
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.postCard}>
      <Text style={styles.name}>{item.name}</Text>

      <Text style={styles.message}>
        {item.message}
      </Text>

      <Text style={styles.date}>
        {item.date}
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => editPost(item)}>
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => deletePost(item.id)}>
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Freedom Wall
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Name (Optional)"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={[styles.input, styles.messageInput]}
        placeholder="Write your message..."
        value={message}
        onChangeText={setMessage}
        multiline
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={addOrUpdatePost}>
        <Text style={styles.btnText}>
          {editingId ? 'Update Post' : 'Add Post'}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f2f2f2',
    marginTop: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 10,
    padding: 10,
  },

  messageInput: {
    height: 100,
    textAlignVertical: 'top',
  },

  addButton: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },

  postCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },

  message: {
    marginTop: 5,
    fontSize: 15,
  },

  date: {
    marginTop: 5,
    color: 'gray',
    fontSize: 12,
  },

  buttonRow: {
    flexDirection: 'row',
    marginTop: 10,
  },

  editBtn: {
    backgroundColor: 'green',
    padding: 8,
    borderRadius: 5,
    marginRight: 10,
  },

  deleteBtn: {
    backgroundColor: 'red',
    padding: 8,
    borderRadius: 5,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
