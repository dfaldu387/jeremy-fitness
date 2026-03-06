import { useState, useEffect } from 'react';
import { BASE_URL } from '../../config';
import ENDPOINTS from '../utils/endpoints';
import HttpUtility from '../utils';
import { LocalGetHelper } from '@helper';

export const useAddToFavourites = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState('');

    const addToFavourites = async (
        userId: number,
        itemId: number,
        itemType: 'news' | 'update' | 'wellness'
    ) => {
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const response: any = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.NEWS_CONTENT.TOGGLE_FAVOURITES,
                { userId, itemId, itemType }
            );

            setSuccess(true);
            setMessage(response.message);

            return response;
        } catch (err: any) {
            setError(err?.message || 'Error toggling favourite');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        addToFavourites,
        loading,
        success,
        error,
        message,
    };
};

export const useGetFavouritesByType = (
    type: 'news' | 'update' | 'wellness',
    page: number = 1,
    limit: number = 10,
    autoFetch: boolean = true
) => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [total, setTotal] = useState<number>(0);

    const fetchFavourites = async () => {
        const user = LocalGetHelper.getUserProfile();
        const userId = user?.id;
        if (!userId) return;
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.NEWS_CONTENT.GET_FAVOURITES_BY_TYPE}?userId=${userId}&type=${type}&page=${page}&limit=${limit}`;
            const response: any = await HttpUtility.getRequest(url);

            const responseData = response?.data?.data || response?.data || [];
            const pagination = response?.data?.pagination;

            setData(responseData);
            setTotal(pagination?.totalCount || response?.total || 0);

            return response;
        } catch (err: any) {
            setError(err?.message || 'Error fetching favourites');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (autoFetch) {
            fetchFavourites();
        }
    }, [type, page, limit]);

    return {
        data,
        loading,
        error,
        total,
        refetch: fetchFavourites,
    };
};

export const useFetchContent = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>({});

    const fetchContent = async (type = "", page = 1, limit = 10) => {
        setLoading(true);
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({ type, page, limit });
            const url = BASE_URL + ENDPOINTS.NEWS_CONTENT.GET_BY_TYPE + query;

            const response: any = await HttpUtility.getRequest(url, {});

            const responseData = response?.data?.data || response?.data || [];
            setData(Array.isArray(responseData) ? responseData : []);
            setPagination(response?.data?.pagination || response?.pagination || {});

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { fetchContent, loading, error, data, pagination };
};
