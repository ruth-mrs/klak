package com.discord.socialsdk.rpc;

import com.discord.socialsdk.rpc.IDiscordRpcCallback;
import com.discord.socialsdk.rpc.IDiscordRpcConnection;

// Servicio local de la app de Discord. El orden de los métodos forma parte del contrato: no se puede cambiar.
interface IDiscordRpcService {
    IDiscordRpcConnection connect(long applicationId, String version, IDiscordRpcCallback callback);
}
