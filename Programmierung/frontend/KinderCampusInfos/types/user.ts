export interface User {
    id: string;
    display_name: string;
    email: string;
    push_token: string;
    interests: UserInterests;
    push_settings: UserPushSettings;
    created_at: string;
}

export interface UserInterests {
    show_meal_plan: boolean;
    category_ids: string[];
}

export interface UserPushSettings {
    notifications_enabled: boolean;
    notification_types: string[];
}