const voiceInput = require('./core/VoiceInputEngine');

console.log('Testing voice system...');

// Test voice system startup
voiceInput.startContinuousListening();

// Test voice command simulation
setTimeout(async () => {
    console.log('\nTesting voice command simulation...');
    const command = await voiceInput.testVoiceSystem();
    console.log('✅ Voice command test completed:', command);
    
    // Clean shutdown
    setTimeout(() => {
        console.log('\n✅ Voice system test completed successfully!');
        process.exit(0);
    }, 1000);
}, 2000);
