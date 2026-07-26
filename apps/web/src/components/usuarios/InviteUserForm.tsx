"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { inviteUser } from "@/lib/actions/usuarios";

export function InviteUserForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await inviteUser(email);
    setLoading(false);

    if (!result.data) {
      toast.error(result.error ?? "No se pudo enviar la invitación");
      return;
    }
    toast.success(`Invitación enviada a ${email}`);
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Invitar por email</label>
        <Input
          type="email"
          required
          placeholder="persona@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-64"
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Enviando..." : "Invitar"}
      </Button>
    </form>
  );
}
