export const getNotificationRoute = (notificationData: any) => {
    const { screen, id } = notificationData || {};

    if (screen && id) {
        return { screen, params: { id } };
    }
    return null;
};