import React, { useState, useRef, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Platform,
    ActivityIndicator,
    ScrollView,
    Modal,
    TextInput,
} from "react-native";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons } from "@components/shared";
import { Colors, Fonts } from "@styles";
import { moderateScale } from "react-native-size-matters";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Logo, MenuCoaching } from "@svgs/index";
import { useNutritionCoach, ChatRoom } from "@customHooks";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = SCREEN_WIDTH * 0.83;
const PROJECTS_STORAGE_KEY = 'nutrition_coach_projects';

interface Project {
    id: string;
    name: string;
    icon: string;
    iconType: string;
    conversationId?: string;
    createdAt: string;
}

export default function NutritionFavouritesAndHistory() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const [chatRoomsList, setChatRoomsList] = useState<ChatRoom[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);

    const [createProjectModalVisible, setCreateProjectModalVisible] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');
    const projectInputRef = useRef<TextInput>(null);

    const [projects, setProjects] = useState<Project[]>([]);
    const [isSearchActive, setIsSearchActive] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<TextInput>(null);

    const {
        getChatRooms,
        chatRoomsLoading,
        startNewConversation,
    } = useNutritionCoach();

    const menuItems = [
        { id: 'newChat', icon: 'edit-2', iconType: 'Feather', label: 'New chat' },
        { id: 'searchChats', icon: 'search', iconType: 'Feather', label: 'Search chats' },
    ];

    const saveProjects = useCallback(async (projectsList: Project[]) => {
        try {
            await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projectsList));
        } catch (error) {
            console.log('Error saving projects:', error);
        }
    }, []);

    const loadChatRoomsAndLinkProjects = useCallback(async () => {
        setInitialLoading(true);
        try {
            const storedProjects = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
            let currentProjects: Project[] = storedProjects ? JSON.parse(storedProjects) : [];

            const response = await getChatRooms(1, 50);
            if (response && response.chatRooms) {
                let projectsUpdated = false;
                const updatedProjects = currentProjects.map(project => {
                    if (!project.conversationId) {
                        const matchingRoom = response.chatRooms.find(
                            room => room.title === project.name
                        );
                        if (matchingRoom) {
                            projectsUpdated = true;
                            return { ...project, conversationId: matchingRoom.S11ConversationId };
                        }
                    }
                    return project;
                });

                if (projectsUpdated) {
                    setProjects(updatedProjects);
                    await saveProjects(updatedProjects);
                } else {
                    setProjects(currentProjects);
                }

                const projectConversationIds = updatedProjects
                    .filter(p => p.conversationId)
                    .map(p => p.conversationId);

                const filteredChatRooms = response.chatRooms.filter(
                    room => !projectConversationIds.includes(room.S11ConversationId)
                );

                setChatRoomsList(filteredChatRooms);
            }
        } catch (error) {
            console.log('Error loading chat rooms:', error);
        } finally {
            setInitialLoading(false);
        }
    }, [getChatRooms, saveProjects]);

    useFocusEffect(
        useCallback(() => {
            loadChatRoomsAndLinkProjects();
        }, [loadChatRoomsAndLinkProjects])
    );

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    };

    const handleNewChat = useCallback(() => {
        startNewConversation();
        navigation.navigate('NutritionCoachHome', {
            startNewChat: true,
            conversationId: null,
        });
    }, [navigation, startNewConversation]);

    const handleMenuItemPress = (itemId: string) => {
        switch (itemId) {
            case 'newChat':
                handleNewChat();
                break;
            case 'searchChats':
                setIsSearchActive(true);
                setTimeout(() => {
                    searchInputRef.current?.focus();
                }, 100);
                break;
            default:
                break;
        }
    };

    const filteredChatRooms = searchQuery.trim()
        ? chatRoomsList.filter(room =>
            room.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : chatRoomsList;

    const handleHistoryItemPress = useCallback((item: ChatRoom) => {
        navigation.navigate('NutritionCoachHome', {
            conversationId: item.S11ConversationId,
            conversationTitle: item.title,
        });
    }, [navigation]);

    const handleNewProjectPress = useCallback(() => {
        setNewProjectName('');
        setCreateProjectModalVisible(true);
        setTimeout(() => {
            projectInputRef.current?.focus();
        }, 100);
    }, []);

    const handleCreateProject = useCallback(async () => {
        if (!newProjectName.trim()) return;

        const newProject: Project = {
            id: `project_${Date.now()}`,
            name: newProjectName.trim(),
            icon: 'folder',
            iconType: 'Feather',
            createdAt: new Date().toISOString(),
        };

        const updatedProjects = [...projects, newProject];
        setProjects(updatedProjects);
        await saveProjects(updatedProjects);

        setCreateProjectModalVisible(false);

        startNewConversation();
        navigation.navigate('NutritionCoachHome', {
            startNewChat: true,
            conversationId: null,
            projectId: newProject.id,
            projectName: newProject.name,
        });
    }, [newProjectName, navigation, startNewConversation, projects, saveProjects]);

    const handleProjectItemPress = useCallback((project: Project) => {
        if (project.conversationId) {

            navigation.navigate('NutritionCoachHome', {
                conversationId: project.conversationId,
                conversationTitle: project.name,
            });
        } else {

            startNewConversation();
            navigation.navigate('NutritionCoachHome', {
                startNewChat: true,
                conversationId: null,
                projectId: project.id,
                projectName: project.name,
            });
        }
    }, [navigation, startNewConversation]);

    const handleClosePanel = () => {
        navigation.goBack();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    };

    const MenuItem = ({ item }: { item: typeof menuItems[0] }) => (
        <TouchableOpacity
            style={styles.menuItem}
            onPress={() => handleMenuItemPress(item.id)}>
            <AppIcons
                type={item.iconType as any}
                name={item.icon}
                size={20}
                color={theme.text}
            />
            <Text style={[styles.menuItemText, { color: theme.text }]}>{item.label}</Text>
        </TouchableOpacity>
    );

    const ProjectItemComponent = ({ project }: { project: Project }) => (
        <TouchableOpacity
            style={styles.projectItem}
            onPress={() => handleProjectItemPress(project)}>
            <AppIcons
                type={project.iconType as any}
                name={project.conversationId ? 'folder' : 'folder-plus'}
                size={20}
                color={project.conversationId ? Colors.yellowFFBA21 : theme.text}
            />
            <View style={styles.projectItemContent}>
                <Text style={[styles.menuItemText, { color: theme.text }]} numberOfLines={1}>
                    {project.name}
                </Text>
                {project.conversationId && (
                    <Text style={[styles.projectItemDate, { color: Colors.gray }]}>
                        {formatDate(project.createdAt)}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );

    const ChatHistoryItemComponent = ({ item }: { item: ChatRoom }) => {
        const isLimitNear = item.messageLimit && item.messageLimit.remaining <= 10;

        return (
            <TouchableOpacity
                style={styles.chatHistoryItem}
                onPress={() => handleHistoryItemPress(item)}>
                <AppIcons
                    type="MaterialCommunityIcons"
                    name="message-outline"
                    size={20}
                    color={theme.text}
                />
                <View style={styles.chatHistoryContent}>
                    <Text style={[styles.chatHistoryText, { color: theme.text }]} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <View style={styles.chatHistoryMeta}>
                        <Text style={[styles.chatHistoryDate, { color: Colors.gray }]}>
                            {formatDate(item.created_at)}
                        </Text>
                        <Text style={[styles.chatHistoryMessages, { color: Colors.gray }]}>
                            • {item.totalMessages} messages
                        </Text>
                        {item.messageLimit && (
                            <Text style={[
                                styles.chatHistoryMessages,
                                { color: isLimitNear ? Colors.red1 : Colors.gray }
                            ]}>
                                • {item.messageLimit.remaining}/{item.messageLimit.max} left
                            </Text>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderCreateProjectModal = () => (
        <Modal
            visible={createProjectModalVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setCreateProjectModalVisible(false)}>
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setCreateProjectModalVisible(false)}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => { }}
                    style={[styles.createProjectModalContent, { backgroundColor: theme.appBackground3 }]}>
                    <View style={styles.createProjectHeader}>
                        <Text style={[styles.createProjectTitle, { color: theme.text }]}>
                            Create project
                        </Text>
                        <View style={styles.createProjectHeaderIcons}>
                            <TouchableOpacity style={styles.headerIconButton}>
                                <AppIcons
                                    type="Feather"
                                    name="settings"
                                    size={20}
                                    color={theme.text}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={() => setCreateProjectModalVisible(false)}>
                                <AppIcons
                                    type="Feather"
                                    name="x"
                                    size={20}
                                    color={theme.text}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={[styles.projectInputContainer, { borderColor: Colors.gray }]}>
                        <AppIcons
                            type="Feather"
                            name="folder"
                            size={20}
                            color={Colors.gray}
                        />
                        <TextInput
                            ref={projectInputRef}
                            style={[styles.projectInput, { color: theme.text }]}
                            placeholder="Project name"
                            placeholderTextColor={Colors.gray}
                            value={newProjectName}
                            onChangeText={setNewProjectName}
                            onSubmitEditing={handleCreateProject}
                            returnKeyType="done"
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.createButton,
                            !newProjectName.trim() && styles.createButtonDisabled
                        ]}
                        onPress={handleCreateProject}
                        disabled={!newProjectName.trim()}>
                        <Text style={[
                            styles.createButtonText,
                            !newProjectName.trim() && styles.createButtonTextDisabled
                        ]}>
                            Create
                        </Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );

    return (
        <View style={styles.container}>
            <View>
                <View style={styles.backdrop} />
            </View>

            <TouchableOpacity
                style={[styles.closeButton, { top: Platform.OS === 'android' ? insets.top + moderateScale(10) : insets.top }]}
                onPress={handleClosePanel}>
                <MenuCoaching width={20} height={20} fill={theme.appBackground10} />
            </TouchableOpacity>

            <View style={[styles.panel, {
                backgroundColor: theme.appBackground3,
                paddingTop: insets.top + 10,
            }]}>
                <TouchableOpacity style={styles.logoContainer} onPress={handlePressLogo}>
                    <Logo width={40} height={40} />
                </TouchableOpacity>

                <ScrollView
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContentContainer}>

                    <View style={styles.menuSection}>
                        {menuItems.map((item) => (
                            <MenuItem key={item.id} item={item} />
                        ))}
                    </View>

                    <View style={[styles.divider, { backgroundColor: Colors.gray }]} />

                    {/* <View style={styles.sectionContainer}>
                        <Text style={[styles.sectionTitle, { color: Colors.gray }]}>Projects</Text>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={handleNewProjectPress}>
                            <AppIcons
                                type="Feather"
                                name="folder-plus"
                                size={20}
                                color={theme.text}
                            />
                            <Text style={[styles.menuItemText, { color: theme.text }]}>New project</Text>
                        </TouchableOpacity>

                        {projects.map((project) => (
                            <ProjectItemComponent key={project.id} project={project} />
                        ))}
                    </View> */}

                    {/* <View style={[styles.divider, { backgroundColor: Colors.gray }]} /> */}

                    <View style={styles.sectionContainer}>
                        <Text style={[styles.sectionTitle, { color: Colors.gray }]}>Your chat history</Text>

                        {isSearchActive && (
                            <View style={[styles.searchContainer, { borderColor: Colors.gray }]}>
                                <AppIcons
                                    type="Feather"
                                    name="search"
                                    size={18}
                                    color={Colors.gray}
                                />
                                <TextInput
                                    ref={searchInputRef}
                                    style={[styles.searchInput, { color: theme.text }]}
                                    placeholder="Search chats..."
                                    placeholderTextColor={Colors.gray}
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                                        <AppIcons
                                            type="Feather"
                                            name="x"
                                            size={18}
                                            color={Colors.gray}
                                        />
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity onPress={() => {
                                    setIsSearchActive(false);
                                    setSearchQuery('');
                                }}>
                                    <Text style={[styles.cancelSearchText, { color: Colors.yellowFFBA21 }]}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {initialLoading || chatRoomsLoading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color={Colors.yellowFFBA21} />
                            </View>
                        ) : filteredChatRooms.length > 0 ? (
                            <View style={styles.chatHistoryList}>
                                {filteredChatRooms.map((item) => (
                                    <ChatHistoryItemComponent key={item.S11ConversationId} item={item} />
                                ))}
                            </View>
                        ) : (
                            <View style={styles.emptyContainer}>
                                <Text style={[styles.emptyText, { color: Colors.gray }]}>
                                    {searchQuery.trim() ? 'No matching chats found' : 'No conversation history'}
                                </Text>
                            </View>
                        )}
                    </View>
                </ScrollView>

                {renderCreateProjectModal()}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
    },
    backdrop: {
        width: SCREEN_WIDTH - PANEL_WIDTH,
        height: '100%',
        backgroundColor: 'transparent',
    },
    closeButton: {
        position: 'absolute',
        left: moderateScale(10),
        zIndex: 10,
        padding: moderateScale(8),
    },
    panel: {
        flex: 1,
        width: PANEL_WIDTH,
        borderTopLeftRadius: moderateScale(20),
        borderBottomLeftRadius: moderateScale(20),
    },
    logoContainer: {
        alignItems: "center",
        marginBottom: moderateScale(20),
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingHorizontal: moderateScale(20),
        paddingBottom: moderateScale(100),
    },
    menuSection: {
        marginBottom: moderateScale(15),
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: moderateScale(12),
        gap: moderateScale(12),
    },
    menuItemText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitRegular,
    },
    projectItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: moderateScale(12),
        gap: moderateScale(12),
    },
    projectItemContent: {
        flex: 1,
    },
    projectItemDate: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.OutfitRegular,
        marginTop: moderateScale(2),
    },
    divider: {
        height: 0.5,
        marginVertical: moderateScale(10),
    },
    sectionContainer: {
        marginTop: moderateScale(5),
    },
    sectionTitle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
        marginBottom: moderateScale(10),
        textTransform: 'capitalize',
    },
    chatHistoryList: {
        marginTop: moderateScale(5),
    },
    chatHistoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: moderateScale(12),
        gap: moderateScale(12),
    },
    chatHistoryContent: {
        flex: 1,
    },
    chatHistoryText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
    },
    chatHistoryDate: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.OutfitRegular,
    },
    chatHistoryMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(2),
    },
    chatHistoryMessages: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.OutfitRegular,
        marginLeft: moderateScale(4),
    },
    loadingContainer: {
        paddingVertical: moderateScale(20),
        alignItems: 'center',
    },
    emptyContainer: {
        paddingVertical: moderateScale(20),
        alignItems: 'center',
    },
    emptyText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-start',
        paddingTop: moderateScale(100),
        paddingHorizontal: moderateScale(20),
    },
    createProjectModalContent: {
        borderRadius: moderateScale(12),
        padding: moderateScale(16),
    },
    createProjectHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    createProjectTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitMedium,
    },
    createProjectHeaderIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(12),
    },
    headerIconButton: {
        padding: moderateScale(4),
    },
    projectInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: moderateScale(8),
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(10),
        gap: moderateScale(10),
    },
    projectInput: {
        flex: 1,
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitRegular,
        padding: 0,
    },
    createButton: {
        backgroundColor: Colors.yellowFFBA21,
        borderRadius: moderateScale(8),
        paddingVertical: moderateScale(12),
        alignItems: 'center',
        marginTop: moderateScale(16),
    },
    createButtonDisabled: {
        backgroundColor: Colors.gray + '40',
    },
    createButtonText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.black,
    },
    createButtonTextDisabled: {
        color: Colors.gray,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: moderateScale(8),
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(8),
        marginBottom: moderateScale(12),
        gap: moderateScale(8),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        padding: 0,
    },
    cancelSearchText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        marginLeft: moderateScale(8),
    },
});
