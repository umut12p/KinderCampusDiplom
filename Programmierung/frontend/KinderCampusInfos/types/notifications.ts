export type NotificationType =
    | 'meal_plan_update'
    | 'new_event'
    | 'event_reminder'
    | 'event_cancelled'
    | 'new_info';

export interface NotificationData {
    event_id?: string;
    meal_id?: string;
    news_id?: string;
    [key: string]: any;
}

export interface NotificationItem {
    id: string;
    user_id: string;
    type: NotificationType;
    title: string;
    message: string;
    data: NotificationData;
    is_read: boolean;
    created_at: string;
}
