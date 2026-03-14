const url =
'wss://skylinestart.evo-games.com/public/baccarat/player/game/KoPTBaccarat0001/socket?messageFormat=json&tableConfig=tdie4gxao3dafqsd&EVOSESSIONID=tswwmlbmnpdqsnbcttcp34fbsnbfigmee0dec02f35753995178ba00fc0f709e718ae5f0d84fcb6f5&client_version=6.20260306.193548.60115-5f465bf1e6-r2&instance=rku2ig-tswwmlbmnpdqsnbc-tdie4gxao3dafqsd';

const options = {
    headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0',
        'Accept-Language': 'en-US,en;q=0.9',
        'Origin': 'https://skylinestart.evo-games.com',
        // Paste your specific cookie string here
        'Cookie': 'bm_ss=ab8e18ef4e; bm_s=YAAQLTPqfQNmL8WcAQAAQWkPxQVSDzfzp1lXsV3HPwGhPahEqQvDSiBsY+02JzSoSNDRb4WQol3ocWa+skV8IXngdD1wvT1sSBfCMFz6KFXZ71SrnhdC6tcSW4/tECtyaClxRXNOfpi1xwiIuDJsNJCDRuhYRUEoNi9QladjRg1P21gHE9nNHs3MnT6HhUXXuXQwQM7fO30Q3h9sAmGe8LXclx/c1CALWrY2T3ABIkf8rE97nFsLB0NhApDRknRCspLpcy296G4MLve+du0830/h7CZ5zRT9RhEfSErYI8bVCw6r9lmQmRLC9D2GugIfilkFhVekBAZNzh378OOP9T5+1EjEs3l3jeOBHYwzN4gEvcpdtb9BBxtdQMtXSmOkNuBXODJOtPwNvhuGDC4cWLA7vGMwhaCsGOyRof2llsvDCN5DHTvnLFPyydLR/dqDN51VRBFMNdyre7/br3EvRhYobTNfRuX6KN6Wc0aNJWNlCj1YZMnrP/5D8wwl3jkKarA4fwsrQtkDjUqg+AtZNBlT+iHcD5ffeIsLLKqBwHHN6Kmd1CFDLyLgRKBTl2Zx2IZRf4qXRRxmAdsnKhT9O6FUrPxc6Y7QhDDqcBKNwEW2t1rYMSD4DLQ0gaxctouYMCZwhe2mqR83zCyuCVwIFPOE8ZrfHB4B5Fo1btQR/DEBJb/ZKC2mv7HmoBx2k4zo+N+N4mGumz+Gs2jYFmwvHAaXhXShuvWBdkUQ6xG+xX1vbLWCyq0l99dVLq2fYBYfoKottKtyCc8=; bm_so=FA34C8D3EFE422AF74EA49483403A5660BC3037C0FB6556E4FFA06094A7488A9~YAAQLTPqfXpcL8WcAQAAbkQPxQb0Vi6Yy8BQCzYdd2oh7S3b+3lhO42Y26Rl9w981VitoKzS8ihaiHj81beyS4D+K0zvxxJJku/xIUpJSoiobj76+kKMNJdNwTaW5KPhKHjOtB2kz3t02ppGUXam2CW/b9WuLStfpiRs/eljm8UVu3Wz+hPxFWeQZSVqxMMcYHzjPKSfyvSEJA0aQsAoQu3BRYPEctw+vQG+7AgYFewN3UXl+GyV+IkhLZp0ewPPDbsAg2vcRxNfKaUqZUurYQT+EhK6/i5eV3zIAKV3FfoSb4lZSlKNKgojkLe1W1sP25mxAwWiFo/Wj0db5rfBkRYTWMBhVU08Q8dwX06Jo6iy08nWgWbXkRD3qxPtEOrPVqDh8rG5IjVil/AzsVUTkJ2k2cpuOTGobfvSFpKf3kGzWIxuk3B1QXRZx2OclCcbP/TqsveR9Nb1KC08a5vJlAmw; ak_bmsc=A9014216517B7FDF3FC8B0DA185E35EB~000000000000000000000000000000~YAAQNiPKFz6e6rKcAQAAwM7mxB90ggWn7HCTleh/lK6pYHVJxOXwuMjAVxMirikbKMjc7ufo+1Oc89RHa+RqxKOuIdwA+O3U2Nmc0ROZZ55tzFPRwssfYmGLat4XMbIRXn5BjcIsfHBcf7XGoEcF/47QwJOLylAudaW+FCPs9/Fxn0ooObF8BAupV7xOWq8JHLK2pkcR50o68PE9bsTmqlauCMNRj60EQqqF86L5ar3omzJ04dj7nId9HjnDJpavgy56bUUi4orGmoOcNHekhwohSAuior8fQFGpEJPiPQPTcxsBXZuISl8vllEN5HMWmctt0TEvUrgEx5AsSHqEwTTR7UPIl6hnYAwqDTz7SH342yzixAnp6Y4NXdQwq7gGidabhD+dV0t31TwxYLX56uDXnAyDc5zzk4IL+GjJw0RKkgAVS7b07DkiyETZ5QpxY7QYfgkm7EpoGzYZIYry9LoiPcxYmMKrSDW8kqmmXHIUS92c+fLF/Txn; bm_sv=64142D29BA498A7F4E284874B307BEFB~YAAQLTPqfatlL8WcAQAA52cPxR/X5mJYfZK2aWQgUxFTDM6c/YA5y4OmlKcpamMpxzy8eZTeEDYiyLw5a1/O6e+L2ke/KInMHc+F1G2yCFLvu4FiL/nuMa4iBYiq03NBLsBh+hJo4TztQ2vIBNt5dF8o5ugCiMuHsnX0N6EnkybF+mEeiIlXkt4u5ZZaXPrnNRSMrF4F+IxnJ8UXh2x7iMtmzT8tAIk2FqJ8QMK5nSnPv9TUWHCmX1Jl3asMewE6q9UlPQ==~1; bm_lso=FA34C8D3EFE422AF74EA49483403A5660BC3037C0FB6556E4FFA06094A7488A9~YAAQLTPqfXpcL8WcAQAAbkQPxQb0Vi6Yy8BQCzYdd2oh7S3b+3lhO42Y26Rl9w981VitoKzS8ihaiHj81beyS4D+K0zvxxJJku/xIUpJSoiobj76+kKMNJdNwTaW5KPhKHjOtB2kz3t02ppGUXam2CW/b9WuLStfpiRs/eljm8UVu3Wz+hPxFWeQZSVqxMMcYHzjPKSfyvSEJA0aQsAoQu3BRYPEctw+vQG+7AgYFewN3UXl+GyV+IkhLZp0ewPPDbsAg2vcRxNfKaUqZUurYQT+EhK6/i5eV3zIAKV3FfoSb4lZSlKNKgojkLe1W1sP25mxAwWiFo/Wj0db5rfBkRYTWMBhVU08Q8dwX06Jo6iy08nWgWbXkRD3qxPtEOrPVqDh8rG5IjVil/AzsVUTkJ2k2cpuOTGobfvSFpKf3kGzWIxuk3B1QXRZx2OclCcbP/TqsveR9Nb1KC08a5vJlAmw~1772832638898; bm_mi=BC185B766A3402F88AC43DBD42A8DD9F~YAAQNiPKF/ed6rKcAQAAFMrmxB/NxOSc+1vF6zoxAlbtsrb0fVfPaQO9soU6qOKKqBJDjzuGTNtF1ZbpygNs2k/xUfEbVaXBT+QPkNmbjKb/5S0tGI/C7tBPADmQgXBLvFNM8NWy+eGsRhH7mQmU62X4VR3T2hwRPF3jxWul5KljTL5+VC567QYCJ3TOX0XvdZdFWtYwxo3cnPij/1EQP0jnTiqOkYnhObrccOH5H22GBwpj/UF4hC8nIVTHAueNJig9LRH5Q+A8PIfPOSbBIgDfzxtmQ4fgYdlHaIkC7tYK/ogZCkraBvoHt/WG85E7ZprM3S+agRR5R8YnOqDjQ==~1; EVOSESSIONID=tswwmlbmnpdqsnbcttcp34fbsnbfigmee0dec02f35753995178ba00fc0f709e718ae5f0d84fcb6f5',
        'Pragma': 'no-cache',
        'Cache-Control': 'no-cache'
    }
};

const ws = new WebSocket(url, options);


ws.onmessage = function incoming(data) {
    // Evolution usually sends gzipped or binary data sometimes, 
    // but with messageFormat=json it should be a string/buffer
    console.info('📩 Message:', data.data);
};

ws.onerror = function error(err) {
    console.error('❌ Error:', err.message);
};

ws.onclose = function close(code, reason) {
    console.log(`🔌 Closed: ${code} - ${reason}`);
};