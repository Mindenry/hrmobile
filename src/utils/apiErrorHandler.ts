/**
 * 统一的 API 错误处理工具
 * 处理网络错误、超时错误等常见错误情况
 */

export interface ApiErrorResult {
  success: false;
  message: string;
  code?: string;
}

export const handleApiError = (error: any, defaultMessage: string = 'เกิดข้อผิดพลาด'): ApiErrorResult => {
  console.error('API Error:', {
    code: error.code,
    message: error.message,
    response: error.response?.data,
    status: error.response?.status,
  });

  // 处理超时错误
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return {
      success: false,
      message: 'การเชื่อมต่อหมดเวลา กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตและลองใหม่อีกครั้ง',
      code: 'TIMEOUT',
    };
  }

  // 处理网络连接错误
  if (
    error.code === 'ECONNREFUSED' ||
    error.code === 'ENOTFOUND' ||
    error.code === 'ERR_NETWORK' ||
    error.code === 'ERR_INTERNET_DISCONNECTED'
  ) {
    return {
      success: false,
      message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบ:\n1. การเชื่อมต่ออินเทอร์เน็ต\n2. ว่า backend server ทำงานอยู่\n3. IP address ถูกต้อง',
      code: 'NETWORK_ERROR',
    };
  }

  // 处理服务器响应错误
  if (error.response) {
    const status = error.response.status;
    const serverMessage = error.response?.data?.message;

    if (status === 404) {
      return {
        success: false,
        message: serverMessage || 'ไม่พบ API endpoint กรุณาตรวจสอบว่า backend server ทำงานอยู่',
        code: 'NOT_FOUND',
      };
    }

    if (status === 401) {
      return {
        success: false,
        message: serverMessage || 'กรุณาเข้าสู่ระบบอีกครั้ง',
        code: 'UNAUTHORIZED',
      };
    }

    if (status === 403) {
      return {
        success: false,
        message: serverMessage || 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้',
        code: 'FORBIDDEN',
      };
    }

    if (status >= 500) {
      return {
        success: false,
        message: serverMessage || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง',
        code: 'SERVER_ERROR',
      };
    }

    return {
      success: false,
      message: serverMessage || defaultMessage,
      code: `HTTP_${status}`,
    };
  }

  // 处理请求已发送但没有响应
  if (error.request) {
    return {
      success: false,
      message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต',
      code: 'NO_RESPONSE',
    };
  }

  // 其他错误
  return {
    success: false,
    message: defaultMessage,
    code: 'UNKNOWN_ERROR',
  };
};
