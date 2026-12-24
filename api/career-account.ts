  if(action==="session"){
    const paystack=process.env.PAYSTACK_SECRET_KEY||"";
    const paymentsEnabled=!!paystack&&(!paystack.startsWith("sk_live_")||process.env.PAYSTACK_LIVE_ENABLED==="true");
    return json({
      enabled,
      emailEnabled:enabled&&emailEnabled(),
      aiEnabled:enabled&&status(),
      paymentsEnabled:enabled&&paymentsEnabled,
      account:enabled?await currentAccount(request):null,
      ...(enabled&&googleClientId()?{googleButton:true}:{})
    });
  }