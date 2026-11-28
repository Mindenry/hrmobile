/**
 * แปลง error จาก axios เป็นข้อความที่ผู้ใช้เข้าใจได้
 * ใช้ร่วมกันทุก API wrapper เพื่อให้ข้อความแจ้งเตือนเหมือนกันทั้งแอป
 */

export interface ApiErrorResult {
  success: false;
  message: string;
  code?: string;
}

const DEBUG_API = false;

export const handleApiError = (error: any, defaultMessage: string = 'เกิดข้อผิดพลาด'): ApiErrorResult => {
  // API error ที่ถูกจัดการแล้วไม่ควรเขียน console.error
  // เพราะ LogBox ของ React Native จะเด้งกล่องแดงทับหน้าจอทุกครั้งที่เน็ตหลุด
  if (DEBUG_API) {
    console.log('[api]', {
      code: error.code,
      message: error.message,
      status: error.response?.status,
      url: error.config?.url,
    });
  }

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return {
      success: false,
      message: 'การเชื่อมต่อหมดเวลา กรุณาตรวจสอบอินเทอร์เน็ตและลองใหม่',
      code: 'TIMEOUT',
    };
  }

  if (
    error.code === 'ECONNREFUSED' ||
    error.code === 'ENOTFOUND' ||
    error.code === 'ERR_NETWORK' ||
    error.code === 'ERR_INTERNET_DISCONNECTED'
  ) {
    return {
      success: false,
      message: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตและที่อยู่ของ backend',
      code: 'NETWORK_ERROR',
    };
  }

  if (error.response) {
    const status = error.response.status;
    const serverMessage = error.response?.data?.message;

    if (status === 404) {
      return {
        success: false,
        message: serverMessage || 'ไม่พบ endpoint ที่เรียก กรุณาตรวจสอบเวอร์ชัน backend',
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
        message: serverMessage || 'เซิร์ฟเวอร์ขัดข้อง กรุณาลองใหม่อีกครั้ง',
        code: 'SERVER_ERROR',
      };
    }

    return {
      success: false,
      message: serverMessage || defaultMessage,
      code: `HTTP_${status}`,
    };
  }

  if (error.request) {
    return {
      success: false,
      message: 'ส่งคำขอแล้วแต่ไม่ได้รับคำตอบ กรุณาตรวจสอบการเชื่อมต่อ',
      code: 'NO_RESPONSE',
    };
  }

  return {
    success: false,
    message: defaultMessage,
    code: 'UNKNOWN_ERROR',
  };
};
