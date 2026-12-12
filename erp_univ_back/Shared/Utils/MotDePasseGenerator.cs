using System.Security.Cryptography;

namespace erp_univ_back.Shared.Utils;

/// <summary>
/// Génère un mot de passe aléatoire conforme à la politique Identity
/// (au moins une majuscule, une minuscule et un chiffre).
/// </summary>
public interface IMotDePasseGenerator
{
    string Generer();
}

public class MotDePasseGenerator : IMotDePasseGenerator
{
    private const string Majuscules = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const string Minuscules = "abcdefghijkmnopqrstuvwxyz";
    private const string Chiffres = "23456789";
    private const string Speciaux = "!@#$%&*?";
    private const int Longueur = 14;

    public string Generer()
    {
        var caracteres = new List<char>(Longueur)
        {
            PrendreAuHasard(Majuscules),
            PrendreAuHasard(Minuscules),
            PrendreAuHasard(Chiffres),
            PrendreAuHasard(Speciaux)
        };

        const string tous = Majuscules + Minuscules + Chiffres + Speciaux;

        while (caracteres.Count < Longueur)
        {
            caracteres.Add(PrendreAuHasard(tous));
        }

        // Mélange de Fisher-Yates avec un générateur cryptographique :
        // évite que les 4 premiers caractères soient toujours connus.
        for (var i = caracteres.Count - 1; i > 0; i--)
        {
            var j = RandomNumberGenerator.GetInt32(i + 1);
            (caracteres[i], caracteres[j]) = (caracteres[j], caracteres[i]);
        }

        return new string(caracteres.ToArray());
    }

    private static char PrendreAuHasard(string source) =>
        source[RandomNumberGenerator.GetInt32(source.Length)];
}
