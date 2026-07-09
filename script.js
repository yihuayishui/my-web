// 👇 修改这里：你的固件文件名
const FIRMWARE_URL = 'firmware.bin'; 
// 👇 修改这里：你的波特率
const BAUD_RATE = 115200; 

let port = null;
let firmwareData = null;

const connectBtn = document.getElementById('connectBtn');
const flashBtn = document.getElementById('flashBtn');
const statusEl = document.getElementById('status');
const logEl = document.getElementById('log');
const progressBar = document.getElementById('progressBar');

function log(msg) {
    logEl.textContent += msg + '\n';
    logEl.scrollTop = logEl.scrollHeight;
}

// 1. 连接串口
connectBtn.addEventListener('click', async () => {
    try {
        port = await navigator.serial.requestPort();
        await port.open({ baudRate: BAUD_RATE });
        statusEl.textContent = '✅ 设备已连接';
        statusEl.style.color = 'green';
        flashBtn.disabled = false;
        connectBtn.disabled = true;
        log('串口连接成功，波特率: ' + BAUD_RATE);
    } catch (err) {
        log('连接失败: ' + err.message);
        statusEl.textContent = '❌ 连接失败';
        statusEl.style.color = 'red';
    }
});

// 2. 开始刷机
flashBtn.addEventListener('click', async () => {
    if (!port) return;
    flashBtn.disabled = true;
    log('正在下载固件...');

    try {
        // 下载固件
        const response = await fetch(FIRMWARE_URL);
        if (!response.ok) throw new Error('固件下载失败，请检查文件路径');
        firmwareData = new Uint8Array(await response.arrayBuffer());
        log(`固件大小: ${(firmwareData.length / 1024).toFixed(2)} KB`);

        // 模拟刷机过程（实际 ESP8266 需要特定的 Bootloader 协议）
        // 这里演示进度条和串口写入逻辑
        const writer = port.writable.getWriter();
        const chunkSize = 1024;
        
        for (let i = 0; i < firmwareData.length; i += chunkSize) {
            const chunk = firmwareData.slice(i, i + chunkSize);
            await writer.write(chunk);
            
            const percent = Math.min(100, Math.round((i / firmwareData.length) * 100));
            progressBar.style.width = percent + '%';
            log(`写入进度: ${percent}%`);
            
            // 模拟延迟，实际刷机需根据硬件响应调整
            await new Promise(r => setTimeout(r, 10)); 
        }

        writer.releaseLock();
        log('✅ 刷机完成！请重启设备。');
        statusEl.textContent = '🎉 刷机成功';
        statusEl.style.color = 'green';

    } catch (err) {
        log('❌ 刷机错误: ' + err.message);
        statusEl.textContent = '❌ 刷机失败';
        statusEl.style.color = 'red';
        flashBtn.disabled = false;
    }
});

// 页面加载时检查浏览器支持
if (!('serial' in navigator)) {
    statusEl.textContent = '⚠️ 当前浏览器不支持 Web Serial API';
    statusEl.style.color = 'orange';
    connectBtn.disabled = true;
}